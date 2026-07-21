export const DEFAULT_COCKPIT_CONTROLS = Object.freeze([
  {
    id: "landing_light_left",
    label: "LAND L",
    purpose: "Luz de pouso esquerda",
    type: "toggle",
    states: ["OFF", "ON"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["land", "landing", "light", "left", "luz", "objeto"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 18, durationMs: 130 }
  },
  {
    id: "landing_light_right",
    label: "LAND R",
    purpose: "Luz de pouso direita",
    type: "toggle",
    states: ["OFF", "ON"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["land", "landing", "light", "right", "luz", "objeto"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 18, durationMs: 130 }
  },
  {
    id: "runway_turnoff_left",
    label: "RWY TURN OFF L",
    purpose: "Luz de saída de pista esquerda",
    type: "toggle",
    states: ["OFF", "ON"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["runway", "turnoff", "turn off", "left", "light"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 18, durationMs: 130 }
  },
  {
    id: "runway_turnoff_right",
    label: "RWY TURN OFF R",
    purpose: "Luz de saída de pista direita",
    type: "toggle",
    states: ["OFF", "ON"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["runway", "turnoff", "turn off", "right", "light"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 18, durationMs: 130 }
  },
  {
    id: "nose_light",
    label: "NOSE",
    purpose: "Luz do trem de nariz",
    type: "rotary",
    states: ["OFF", "TAXI", "TO"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["nose", "taxi", "takeoff", "light", "selector"],
    animation: { kind: "rotate", axis: [0, 0, 1], angleDeg: 70, durationMs: 160 }
  },
  {
    id: "nav_logo",
    label: "NAV & LOGO",
    purpose: "Luzes de navegação e logotipo",
    type: "rotary",
    states: ["OFF", "1", "2"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["nav", "logo", "navigation", "light", "selector"],
    animation: { kind: "rotate", axis: [0, 0, 1], angleDeg: 60, durationMs: 160 }
  },
  {
    id: "beacon",
    label: "BEACON",
    purpose: "Luz anticolisão vermelha",
    type: "toggle",
    states: ["OFF", "ON"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["beacon", "anti collision", "light"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 18, durationMs: 130 }
  },
  {
    id: "strobe",
    label: "STROBE",
    purpose: "Luzes estroboscópicas",
    type: "rotary",
    states: ["OFF", "AUTO", "ON"],
    initialState: "AUTO",
    nodeNames: [],
    searchTerms: ["strobe", "light", "auto", "selector"],
    animation: { kind: "rotate", axis: [0, 0, 1], angleDeg: 60, durationMs: 160 }
  },
  {
    id: "seat_belts",
    label: "SEAT BELTS",
    purpose: "Aviso para cintos de segurança",
    type: "rotary",
    states: ["OFF", "AUTO", "ON"],
    initialState: "AUTO",
    nodeNames: [],
    searchTerms: ["seat", "belt", "belts", "sign", "selector"],
    animation: { kind: "rotate", axis: [0, 0, 1], angleDeg: 60, durationMs: 160 }
  },
  {
    id: "engine_mode_selector",
    label: "ENG MODE",
    purpose: "Seletor de modo dos motores",
    type: "rotary",
    states: ["CRANK", "NORM", "IGN_START"],
    initialState: "NORM",
    nodeNames: [],
    searchTerms: ["engine", "eng", "mode", "crank", "norm", "ign", "start", "selector"],
    animation: { kind: "rotate", axis: [0, 1, 0], angleDeg: 90, durationMs: 190 }
  },
  {
    id: "engine_master_1",
    label: "ENG 1 MASTER",
    purpose: "Chave mestre do motor 1",
    type: "lever",
    states: ["OFF", "ON"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["engine", "eng", "master", "1", "lever"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 42, durationMs: 180 }
  },
  {
    id: "engine_master_2",
    label: "ENG 2 MASTER",
    purpose: "Chave mestre do motor 2",
    type: "lever",
    states: ["OFF", "ON"],
    initialState: "OFF",
    nodeNames: [],
    searchTerms: ["engine", "eng", "master", "2", "lever"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 42, durationMs: 180 }
  },
  {
    id: "gear_lever",
    label: "GEAR",
    purpose: "Alavanca do trem de pouso",
    type: "lever",
    states: ["DOWN", "UP"],
    initialState: "DOWN",
    nodeNames: [],
    searchTerms: ["gear", "landing", "lever", "trem", "pouso"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 58, durationMs: 240 }
  },
  {
    id: "parking_brake",
    label: "PARK BRK",
    purpose: "Freio de estacionamento",
    type: "rotary",
    states: ["OFF", "ON"],
    initialState: "ON",
    nodeNames: [],
    searchTerms: ["parking", "park", "brake", "brk", "freio"],
    animation: { kind: "rotate", axis: [0, 0, 1], angleDeg: 90, durationMs: 190 }
  },
  {
    id: "side_stick_captain",
    label: "CAPT SIDE STICK",
    purpose: "Side stick do comandante",
    type: "analog",
    states: ["CENTER"],
    initialState: "CENTER",
    nodeNames: [],
    searchTerms: ["side", "stick", "sidestick", "captain", "capt"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 0, durationMs: 80 }
  },
  {
    id: "engine_1_fire_guard",
    label: "ENG 1 FIRE",
    purpose: "Proteção e botão de fogo do motor 1",
    type: "guard",
    states: ["CLOSED", "OPEN"],
    initialState: "CLOSED",
    nodeNames: [],
    searchTerms: ["engine", "eng", "1", "fire", "guard", "cover"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 72, durationMs: 210 }
  },
  {
    id: "engine_2_fire_guard",
    label: "ENG 2 FIRE",
    purpose: "Proteção e botão de fogo do motor 2",
    type: "guard",
    states: ["CLOSED", "OPEN"],
    initialState: "CLOSED",
    nodeNames: [],
    searchTerms: ["engine", "eng", "2", "fire", "guard", "cover"],
    animation: { kind: "rotate", axis: [1, 0, 0], angleDeg: 72, durationMs: 210 }
  }
]);

export function validateControlManifest(controls = DEFAULT_COCKPIT_CONTROLS) {
  const ids = new Set();
  for (const control of controls) {
    if (!control.id || ids.has(control.id)) {
      throw new Error(`Controle inválido ou duplicado: ${control.id ?? "sem id"}`);
    }
    ids.add(control.id);
    if (!Array.isArray(control.states) || control.states.length === 0) {
      throw new Error(`Controle ${control.id} não possui estados.`);
    }
    if (!control.states.includes(control.initialState)) {
      throw new Error(`Estado inicial inválido em ${control.id}.`);
    }
  }
  return true;
}
