// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  future: {
    compatibilityVersion: 5,
  },

  // Absolute base for og:image URLs. Without it, Cloudflare Pages builds
  // point og:image at the per-deployment *.pages.dev URL.
  site: {
    url: "https://sandeep.ramgolam.com",
  },

  content: {
    highlight: {
      preload: ["scss"],
    },
  },

  app: {
    head: {
      link: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/favicon.svg",
        },
      ],
      script: [
        {
          src: "https://gc.zgo.at/count.js",
          async: true,
          "data-goatcounter": "https://mrsunshyne.goatcounter.com/count",
        },
      ],
    },
  },

  experimental: {
    viewTransition: true,
  },

  devtools: { enabled: true },

  modules: [
    "@nuxt/ui",
    "@nuxt/content",
    "@nuxt/image",
    "nuxt-og-image",
    "nuxt-mcp-dev",
  ],

  components: [
    {
      path: "~/components",
      global: false,
    },
    {
      path: "~/components/global",
      global: true,
    },
  ],

  nitro: {
    externals: {
      inline: [new URL("./data/", import.meta.url).pathname],
    },
    prerender: {
      crawlLinks: true,
      // Only linked from emails or agent tooling, so the crawler can't always find them.
      routes: [
        "/",
        "/subscribe/confirm/",
        "/subscribe/manage/",
        "/llms.txt",
        "/site-index.json",
      ],
      failOnError: false,
    },
  },

  // Baked into the static build at `pnpm generate` time — defaults must be the
  // production values. Local overrides via NUXT_PUBLIC_* env vars in .env.
  runtimeConfig: {
    public: {
      commentsApiUrl: "https://comments.ramgolam.com",
      // Turnstile sitekeys are public — safe to commit (see comments-worker/README.md)
      turnstileSiteKey: "0x4AAAAAADxcem8PeL7oRLW6",
    },
  },

  compatibilityDate: "2025-12-09",

  // Configure image optimization
  image: {
    provider: process.env.NODE_ENV === "production" ? "cloudflare" : "ipx",
    quality: 80,
    format: ["webp", "avif", "jpg", "png"],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
    presets: {
      avatar: {
        modifiers: {
          format: "webp",
          width: 150,
          height: 150,
          quality: 80,
        },
      },
      cover: {
        modifiers: {
          format: "webp",
          width: 800,
          quality: 80,
        },
      },
    },
  },

  // register a component
  css: ["~/assets/css/main.css", "~/styles/global.css"],

  ui: {
    fonts: false,
  },

  devServer: {
    port: 4242,
  },

  vite: {
    optimizeDeps: {
      include: [
        "@baseline-banner/vue",
        "@vueuse/core",
        "clsx",
        "tailwind-merge",
      ],
    },
  },

  build: {
    transpile: [],
  },
});
