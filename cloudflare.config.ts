import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "wonderlandcenter",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-16",
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        id: "1886fbea-6b4d-4a37-86fe-20fd63c5eb2a",
        name: "wonderland-ngo-community",
      }),
      EMAIL: bindings.sendEmail(),
      NOTIFY_FROM: bindings.text("noreply@wonderland.expert"),
      NOTIFY_TO: bindings.secret(),
    },
  }),
});
