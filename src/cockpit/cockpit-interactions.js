const DEFAULT_OPTIONS = Object.freeze({
  tapTolerancePx: 12,
  tapMaxDurationMs: 650,
  hoverIntervalMs: 40,
  tooltipOffsetPx: 14
});

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function normalizedName(value) {
  return String(value ?? "").trim().toLowerCase();
}

function nextState(control, currentState) {
  const index = Math.max(0, control.states.indexOf(currentState));
  return control.states[(index + 1) % control.states.length];
}

function stateAmount(control, state) {
  if (control.states.length <= 1) return 0;
  const index = Math.max(0, control.states.indexOf(state));
  return index / (control.states.length - 1);
}

function pickNodeName(picked) {
  return (
    picked?.detail?.node?.name ??
    picked?.detail?.modelNode?.name ??
    picked?.node?.name ??
    picked?.modelNode?.name ??
    picked?.id?.nodeName ??
    picked?.id?.name ??
    (typeof picked?.id === "string" ? picked.id : undefined)
  );
}

export class CockpitInteractionController {
  constructor({
    Cesium,
    viewer,
    model,
    controls,
    onControlChange = null,
    options = {}
  }) {
    if (!Cesium || !viewer || !model) {
      throw new Error("Cesium, viewer e model são obrigatórios.");
    }
    if (!Array.isArray(controls) || controls.length === 0) {
      throw new Error("O catálogo de controles está vazio.");
    }

    this.Cesium = Cesium;
    this.viewer = viewer;
    this.scene = viewer.scene;
    this.canvas = viewer.canvas;
    this.model = model;
    this.controls = controls;
    this.onControlChange = onControlChange;
    this.options = { ...DEFAULT_OPTIONS, ...options };

    this.controlById = new Map();
    this.controlByNodeName = new Map();
    this.runtime = new Map();
    this.pointer = null;
    this.hoveredControl = null;
    this.lastHoverAt = 0;
    this.destroyed = false;

    this.tooltip = this.#createTooltip();
    this.boundHandlers = {
      pointerdown: (event) => this.#onPointerDown(event),
      pointermove: (event) => this.#onPointerMove(event),
      pointerup: (event) => this.#onPointerUp(event),
      pointercancel: () => this.#cancelPointer(),
      pointerleave: () => this.#clearHover()
    };

    this.#indexControls();
    this.#attachPointerEvents();
  }

  async initialize() {
    if (!this.model.ready) {
      if (this.model.readyEvent?.addEventListener) {
        await new Promise((resolve, reject) => {
          const removeReady = this.model.readyEvent.addEventListener(() => {
            removeReady?.();
            removeError?.();
            resolve();
          });
          const removeError = this.model.errorEvent?.addEventListener?.((error) => {
            removeReady?.();
            removeError?.();
            reject(error);
          });
        });
      } else if (this.model.readyPromise) {
        await this.model.readyPromise;
      }
    }

    const report = [];
    for (const control of this.controls) {
      const candidates = Array.isArray(control.nodeNames) ? control.nodeNames : [];
      let node = null;
      let matchedName = null;

      for (const candidate of candidates) {
        node = this.model.getNode(candidate);
        if (node) {
          matchedName = candidate;
          break;
        }
      }

      if (node) {
        const baseMatrix = this.Cesium.Matrix4.clone(
          node.originalMatrix ?? node.matrix,
          new this.Cesium.Matrix4()
        );
        this.runtime.set(control.id, {
          node,
          baseMatrix,
          nodeName: matchedName,
          state: control.initialState,
          amount: stateAmount(control, control.initialState),
          animationToken: 0
        });
        this.#applyAmount(control, this.runtime.get(control.id), stateAmount(control, control.initialState));
      }

      report.push({
        id: control.id,
        label: control.label,
        matched: Boolean(node),
        nodeName: matchedName,
        candidates
      });
    }

    return report;
  }

  registerNodeName(controlId, nodeName) {
    const control = this.controlById.get(controlId);
    if (!control) throw new Error(`Controle não encontrado: ${controlId}`);
    const normalized = normalizedName(nodeName);
    if (!normalized) throw new Error("Nome do nó vazio.");
    this.controlByNodeName.set(normalized, control);
  }

  getState(controlId) {
    return this.runtime.get(controlId)?.state ?? this.controlById.get(controlId)?.initialState;
  }

  async activate(controlId, requestedState = null) {
    const control = this.controlById.get(controlId);
    if (!control) throw new Error(`Controle não encontrado: ${controlId}`);

    const runtime = this.runtime.get(controlId);
    if (!runtime) {
      throw new Error(`O controle ${controlId} ainda não está ligado a um nó real do GLB.`);
    }

    if (control.type === "momentary") {
      await this.#animateMomentary(control, runtime);
      this.#emitChange(control, runtime.state, runtime.state);
      return runtime.state;
    }

    const previousState = runtime.state;
    const targetState = requestedState ?? nextState(control, previousState);
    if (!control.states.includes(targetState)) {
      throw new Error(`Estado ${targetState} inválido para ${controlId}.`);
    }

    await this.#animateTo(control, runtime, stateAmount(control, targetState));
    runtime.state = targetState;
    this.#emitChange(control, previousState, targetState);
    return targetState;
  }

  async setState(controlId, state, { animate = true } = {}) {
    const control = this.controlById.get(controlId);
    const runtime = this.runtime.get(controlId);
    if (!control || !runtime) return false;
    if (!control.states.includes(state)) return false;

    const previousState = runtime.state;
    if (animate) {
      await this.#animateTo(control, runtime, stateAmount(control, state));
    } else {
      this.#applyAmount(control, runtime, stateAmount(control, state));
    }
    runtime.state = state;
    this.#emitChange(control, previousState, state);
    return true;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const [name, handler] of Object.entries(this.boundHandlers)) {
      this.canvas.removeEventListener(name, handler);
    }
    this.tooltip.remove();
    this.runtime.clear();
    this.controlByNodeName.clear();
  }

  #indexControls() {
    for (const control of this.controls) {
      if (!control.id || this.controlById.has(control.id)) {
        throw new Error(`ID de controle inválido ou duplicado: ${control.id}`);
      }
      this.controlById.set(control.id, control);
      for (const nodeName of control.nodeNames ?? []) {
        this.controlByNodeName.set(normalizedName(nodeName), control);
      }
    }
  }

  #attachPointerEvents() {
    this.canvas.style.touchAction = "none";
    for (const [name, handler] of Object.entries(this.boundHandlers)) {
      this.canvas.addEventListener(name, handler, { passive: false });
    }
  }

  #createTooltip() {
    const element = document.createElement("div");
    element.dataset.cockpitTooltip = "true";
    Object.assign(element.style, {
      position: "fixed",
      zIndex: "99999",
      display: "none",
      pointerEvents: "none",
      maxWidth: "260px",
      padding: "7px 9px",
      borderRadius: "6px",
      background: "rgba(8, 12, 18, 0.92)",
      color: "#fff",
      border: "1px solid rgba(255,255,255,0.24)",
      font: "600 12px/1.35 system-ui, sans-serif",
      boxShadow: "0 4px 18px rgba(0,0,0,0.35)"
    });
    document.body.appendChild(element);
    return element;
  }

  #onPointerDown(event) {
    if (this.destroyed || this.pointer) return;
    this.pointer = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      startedAt: performance.now(),
      moved: false
    };
    this.canvas.setPointerCapture?.(event.pointerId);
  }

  #onPointerMove(event) {
    if (this.destroyed) return;
    if (this.pointer?.id === event.pointerId) {
      this.pointer.lastX = event.clientX;
      this.pointer.lastY = event.clientY;
      const distance = Math.hypot(
        event.clientX - this.pointer.startX,
        event.clientY - this.pointer.startY
      );
      if (distance > this.options.tapTolerancePx) {
        this.pointer.moved = true;
        this.#clearHover();
      }
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverAt < this.options.hoverIntervalMs) return;
    this.lastHoverAt = now;
    this.#updateHover(event.clientX, event.clientY);
  }

  async #onPointerUp(event) {
    if (!this.pointer || this.pointer.id !== event.pointerId) return;
    const pointer = this.pointer;
    this.pointer = null;
    this.canvas.releasePointerCapture?.(event.pointerId);

    const duration = performance.now() - pointer.startedAt;
    const distance = Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY);
    const isTap = !pointer.moved && distance <= this.options.tapTolerancePx && duration <= this.options.tapMaxDurationMs;
    if (!isTap) return;

    const control = this.#pickControl(event.clientX, event.clientY);
    if (!control) return;
    event.preventDefault();

    try {
      await this.activate(control.id);
      this.#showTooltip(control, event.clientX, event.clientY);
    } catch (error) {
      console.error("[CockpitInteraction] Falha ao ativar controle", control.id, error);
    }
  }

  #cancelPointer() {
    this.pointer = null;
  }

  #pickControl(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const position = new this.Cesium.Cartesian2(clientX - rect.left, clientY - rect.top);
    const picked = this.scene.pick(position);
    if (!this.Cesium.defined(picked)) return null;
    if (picked.primitive && picked.primitive !== this.model) return null;

    const nodeName = pickNodeName(picked);
    if (!nodeName) return null;
    return this.controlByNodeName.get(normalizedName(nodeName)) ?? null;
  }

  #updateHover(clientX, clientY) {
    const control = this.#pickControl(clientX, clientY);
    if (!control) {
      this.#clearHover();
      return;
    }
    this.hoveredControl = control;
    this.canvas.style.cursor = "pointer";
    this.#showTooltip(control, clientX, clientY);
  }

  #showTooltip(control, clientX, clientY) {
    const state = this.getState(control.id);
    this.tooltip.textContent = `${control.label} — ${control.purpose} [${state}]`;
    this.tooltip.style.left = `${clientX + this.options.tooltipOffsetPx}px`;
    this.tooltip.style.top = `${clientY + this.options.tooltipOffsetPx}px`;
    this.tooltip.style.display = "block";
  }

  #clearHover() {
    this.hoveredControl = null;
    this.canvas.style.cursor = "";
    this.tooltip.style.display = "none";
  }

  #emitChange(control, previousState, state) {
    const detail = { id: control.id, control, previousState, state };
    this.onControlChange?.(detail);
    this.canvas.dispatchEvent(new CustomEvent("cockpit-control-change", { detail }));
  }

  async #animateMomentary(control, runtime) {
    const half = Math.max(40, Math.round((control.animation?.durationMs ?? 120) / 2));
    await this.#animateAmount(control, runtime, runtime.amount, 1, half);
    await this.#animateAmount(control, runtime, 1, 0, half);
  }

  async #animateTo(control, runtime, targetAmount) {
    const duration = Math.max(0, control.animation?.durationMs ?? 150);
    return this.#animateAmount(control, runtime, runtime.amount, targetAmount, duration);
  }

  #animateAmount(control, runtime, from, to, durationMs) {
    const token = ++runtime.animationToken;
    if (durationMs === 0 || from === to) {
      this.#applyAmount(control, runtime, to);
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const startedAt = performance.now();
      const step = (now) => {
        if (runtime.animationToken !== token || this.destroyed) {
          resolve();
          return;
        }
        const progress = clamp((now - startedAt) / durationMs, 0, 1);
        const amount = from + (to - from) * easeInOutCubic(progress);
        this.#applyAmount(control, runtime, amount);
        if (progress < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  #applyAmount(control, runtime, amount) {
    const animation = control.animation ?? {};
    const C = this.Cesium;
    const result = C.Matrix4.clone(runtime.baseMatrix, new C.Matrix4());

    if (animation.kind === "translate" || animation.kind === "press") {
      const axis = C.Cartesian3.normalize(
        C.Cartesian3.fromArray(animation.axis ?? [0, 0, -1]),
        new C.Cartesian3()
      );
      const distance = (animation.distanceMeters ?? 0.004) * amount;
      const translation = C.Cartesian3.multiplyByScalar(axis, distance, new C.Cartesian3());
      const delta = C.Matrix4.fromTranslation(translation, new C.Matrix4());
      C.Matrix4.multiply(runtime.baseMatrix, delta, result);
    } else if (animation.kind === "rotate") {
      const axis = C.Cartesian3.normalize(
        C.Cartesian3.fromArray(animation.axis ?? [0, 0, 1]),
        new C.Cartesian3()
      );
      const radians = C.Math.toRadians((animation.angleDeg ?? 0) * amount);
      const quaternion = C.Quaternion.fromAxisAngle(axis, radians, new C.Quaternion());
      const rotation3 = C.Matrix3.fromQuaternion(quaternion, new C.Matrix3());
      const rotation4 = C.Matrix4.fromRotationTranslation(rotation3, C.Cartesian3.ZERO, new C.Matrix4());

      const pivot = C.Cartesian3.fromArray(animation.pivot ?? [0, 0, 0]);
      if (!C.Cartesian3.equals(pivot, C.Cartesian3.ZERO)) {
        const toPivot = C.Matrix4.fromTranslation(pivot, new C.Matrix4());
        const fromPivot = C.Matrix4.fromTranslation(
          C.Cartesian3.negate(pivot, new C.Cartesian3()),
          new C.Matrix4()
        );
        const pivoted = C.Matrix4.multiply(toPivot, rotation4, new C.Matrix4());
        C.Matrix4.multiply(pivoted, fromPivot, pivoted);
        C.Matrix4.multiply(runtime.baseMatrix, pivoted, result);
      } else {
        C.Matrix4.multiply(runtime.baseMatrix, rotation4, result);
      }
    }

    runtime.node.matrix = result;
    runtime.amount = amount;
    this.scene.requestRender?.();
  }
}
