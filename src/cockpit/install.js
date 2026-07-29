import { CockpitInteractionController } from "./cockpit-interactions.js";
import { DEFAULT_COCKPIT_CONTROLS, validateControlManifest } from "./default-controls.js";

/**
 * Instala o sistema inicial de interação no A320 carregado pelo Cesium.
 *
 * O catálogo ainda precisa receber os nomes reais dos nós do GLB em `nodeNames`.
 * O relatório retornado mostra quais controles foram encontrados.
 */
export async function installCockpitInteractions({
  Cesium = globalThis.Cesium,
  viewer,
  model,
  controls = DEFAULT_COCKPIT_CONTROLS,
  onControlChange = null
}) {
  validateControlManifest(controls);

  if (!model.allowPicking) {
    console.warn(
      "[CockpitInteraction] O modelo foi carregado sem allowPicking. " +
      "Recarregue-o com allowPicking: true para permitir clique nos controles."
    );
  }

  const controller = new CockpitInteractionController({
    Cesium,
    viewer,
    model,
    controls,
    onControlChange
  });

  const bindingReport = await controller.initialize();
  const matched = bindingReport.filter((item) => item.matched);
  const missing = bindingReport.filter((item) => !item.matched);

  console.table(bindingReport);
  console.info(
    `[CockpitInteraction] ${matched.length} controle(s) ligado(s); ` +
    `${missing.length} aguardando mapeamento do GLB.`
  );

  return { controller, bindingReport, matched, missing };
}
