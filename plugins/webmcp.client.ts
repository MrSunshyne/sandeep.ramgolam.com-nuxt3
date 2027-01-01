import { effectScope } from "vue";
import { useWebMCPTools } from "vue-webmcp";
import { siteWebMCPTools } from "~/utils/webmcp-tools";

export default defineNuxtPlugin((nuxtApp) => {
  const scope = effectScope(true);
  scope.run(() => {
    nuxtApp.vueApp.runWithContext(() => {
      useWebMCPTools(siteWebMCPTools, {
        annotations: {
          readOnlyHint: true,
        },
      });
    });
  });
});
