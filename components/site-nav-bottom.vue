<script setup lang="ts">
// sticky: desktop-only behavior — on the homepage the framed sketchbook bar
// rests at the bottom of the hero fold, follows the scroll to top: 0, and
// tightens into an elevated floating bar; inner pages place the same framed bar
// at the top and let it scroll away with the page. Both share
// `view-transition-name: dock` for smooth cross-page glides.
defineProps({
  sticky: {
    type: Boolean,
    default: true,
  },
});

const route = useRoute();

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog/" },
  { label: "Talks", href: "/talks/" },
  { label: "Events", href: "/events/" },
  { label: "Projects", href: "/timeline/?type=project" },
];

function isLinkActive(href: string) {
  const path = route.path;
  if (href === "/") return path === "/";
  if (href === "/about") return path === "/about" || path === "/about/";
  if (href === "/blog/") return path.startsWith("/blog");
  if (href === "/talks/") return path.startsWith("/talks");
  if (href === "/events/") return path.startsWith("/events");
  if (href === "/timeline/?type=project") {
    return path.startsWith("/timeline") && route.query.type === "project";
  }
  return path === href;
}
</script>

<template>
  <nav
    class="site-nav-bottom"
    :class="{ 'nav-not-sticky': !sticky }"
    style="view-transition-name: dock"
  >
    <div class="nav-shell">
      <div class="nav-dock">
        <!-- Hand-drawn architectural ink frame (desktop); morphs tauter on scroll -->
        <svg
          class="frame-border"
          viewBox="0 0 800 60"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            class="frame-path"
            d="M16 4 Q6 3 4 12 Q2 21 3 31 Q2 42 5 50 Q7 57 17 56 Q160 58 310 55 Q490 58 640 55 Q740 57 784 56 Q794 57 796 48 Q798 38 797 29 Q798 18 795 10 Q793 3 783 4 Q635 2 475 5 Q310 2 155 5 Q70 3 16 4 Z"
            stroke="currentColor"
            stroke-width="1.65"
            stroke-linecap="round"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
            fill="var(--frame-bg)"
          />
        </svg>

        <div class="nav-inner">
          <NuxtLink href="/" class="nav-logo block" title="Home">
            <SiteLogo />
            <span class="sr-only">Sandeep Ramgolam Logo</span>
          </NuxtLink>
          <ul class="nav-links">
            <li
              v-for="link in links"
              :key="link.href"
              :class="{
                'sm:hidden': link.label === 'Home',
                'hidden sm:block': link.label === 'About',
              }"
            >
              <NuxtLink
                :href="link.href"
                class="nav-link"
                :class="{ 'is-active': isLinkActive(link.href) }"
                :aria-current="isLinkActive(link.href) ? 'page' : undefined"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </nav>
</template>

<style>
@reference "tailwindcss";

.site-nav-bottom {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 50;
  display: flex;
  justify-content: center;
  padding: 12px;
  background: transparent;
}

.site-nav-bottom .nav-shell {
  display: contents;
}

.site-nav-bottom .nav-dock {
  --dock-bg: #ffffff;
  position: relative;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  border: 2px solid #e5e7eb;
  border-radius: 9999px;
  background: var(--dock-bg);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  width: auto;
  max-width: calc(100vw - 24px);
}

html.dark .site-nav-bottom .nav-dock {
  --dock-bg: rgb(30 41 59);
  border-color: rgb(71 85 105);
}

html.sepia .site-nav-bottom .nav-dock {
  --dock-bg: #f6eedc;
  border-color: #cbb893;
}

.site-nav-bottom .frame-border {
  display: none;
}

.site-nav-bottom .nav-inner {
  @apply px-3 py-2.5;
  @apply flex items-center justify-center;
  position: relative;
  z-index: 1;
  width: 100%;
}

.site-nav-bottom .nav-logo {
  @apply hidden sm:flex;
  text-decoration: none;
  flex-shrink: 0;
}

.site-nav-bottom .nav-logo .logo {
  width: 6.5rem !important;
  padding-left: 0 !important;
}

.site-nav-bottom .nav-links {
  @apply flex items-center justify-center gap-1;
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
  min-width: 0;
}

/* Very narrow phones: squeeze further so all links stay in the pill */
@media (max-width: 379px) {
  .site-nav-bottom .nav-inner {
    @apply px-2;
  }

  .site-nav-bottom .nav-link {
    padding-inline: 6px !important;
  }
}

.site-nav-bottom .nav-link {
  @apply px-2 py-2;
  @apply font-bold text-xs;
  @apply transition-colors duration-200;
  text-decoration: none;
  position: relative;
  display: block;
  color: #111827; /* gray-900 */
}

html.dark .site-nav-bottom .nav-link {
  color: #ffffff;
}

html.sepia .site-nav-bottom .nav-link {
  color: #433422;
}

/* Hand-drawn underline on hover & active */
.site-nav-bottom .nav-link::after {
  content: "";
  position: absolute;
  left: 0.625rem;
  right: 0.625rem;
  bottom: 0;
  height: 10px;
  background: currentColor;
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg width='100' height='8' viewBox='0 0 100 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 5.5C11 3.5 19 6 29 4.5C39 3 49 4 59 5C69 6 79 5.5 89 5C93 4.8 97 4.5 99 4' stroke='black' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg width='100' height='8' viewBox='0 0 100 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 5.5C11 3.5 19 6 29 4.5C39 3 49 4 59 5C69 6 79 5.5 89 5C93 4.8 97 4.5 99 4' stroke='black' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E");
  -webkit-mask-repeat: repeat-x;
  mask-repeat: repeat-x;
  -webkit-mask-position: 0 100%;
  mask-position: 0 100%;
  -webkit-mask-size: auto 8px;
  mask-size: auto 8px;
  opacity: 0;
  transition:
    opacity 0.3s ease-out,
    -webkit-mask-size 0.3s ease-out,
    mask-size 0.3s ease-out;
  pointer-events: none;
}

.site-nav-bottom .nav-link:hover::after {
  opacity: 1;
  -webkit-mask-size: auto 10px;
  mask-size: auto 10px;
}

/* Active state - always show underline. Named for the View Transitions API:
   on route change the browser morphs it from the old item to the new one
   instead of fading. transition: none so the snapshot is never mid-fade. */
.site-nav-bottom .nav-link.is-active::after {
  opacity: 1;
  -webkit-mask-size: auto 10px;
  mask-size: auto 10px;
  transition: none;
  view-transition-name: nav-underline;
}

/* The flying underline: quick, with a springy overshoot */
::view-transition-group(nav-underline) {
  animation-duration: 0.4s;
  animation-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Keep the underline crisp while it travels — no cross-fade blend */
::view-transition-old(nav-underline) {
  display: none;
}

::view-transition-new(nav-underline) {
  animation: none;
  opacity: 1;
}

/* Desktop framed sketchbook bar — unified across homepage and inner pages */
@media (min-width: 640px) {
  .site-nav-bottom {
    position: sticky;
    top: 0;
    bottom: auto;
    display: block;
    padding: 0;
    container-type: scroll-state;
    pointer-events: none;
  }

  .site-nav-bottom.nav-not-sticky {
    position: relative;
  }

  .site-nav-bottom .nav-shell {
    --frame-bg: rgb(249 250 251 / 0.92);
    --frame-stuck-bg: #ffffff;
    --frame-stroke: rgb(156 163 175 / 0.65);
    --frame-stuck-stroke: rgb(107 114 128 / 0.72);
    --frame-stuck-shadow: drop-shadow(0 12px 24px rgb(15 23 42 / 0.12));
    --pill-hover-bg: rgb(17 24 39 / 0.04);
    --pill-active-bg: rgb(17 24 39 / 0.065);
    display: block;
    width: 100%;
    padding: var(--dock-padding-top) 1.5rem var(--dock-padding);
    transition: padding 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  html.dark .site-nav-bottom .nav-shell {
    --frame-bg: rgb(15 23 42 / 0.52);
    --frame-stuck-bg: #0f172a;
    --frame-stroke: rgb(148 163 184 / 0.45);
    --frame-stuck-stroke: rgb(148 163 184 / 0.65);
    --frame-stuck-shadow: drop-shadow(0 14px 28px rgb(2 6 23 / 0.55));
    --pill-hover-bg: rgb(255 255 255 / 0.05);
    --pill-active-bg: rgb(255 255 255 / 0.09);
  }

  html.sepia .site-nav-bottom .nav-shell {
    --frame-bg: rgb(232 222 198 / 0.85);
    --frame-stuck-bg: #ebe1ca;
    --frame-stroke: rgb(92 73 50 / 0.5);
    --frame-stuck-stroke: rgb(92 73 50 / 0.68);
    --frame-stuck-shadow: drop-shadow(0 12px 24px rgb(67 52 34 / 0.16));
    --pill-hover-bg: rgb(92 73 50 / 0.06);
    --pill-active-bg: rgb(92 73 50 / 0.1);
  }

  .site-nav-bottom.nav-not-sticky .nav-shell {
    padding: var(--dock-padding-top) 1.5rem 0;
  }

  .site-nav-bottom .nav-dock {
    pointer-events: auto;
    display: flex;
    align-items: center;
    width: 100%;
    max-width: 49rem; /* 784px: matches max-w-[52rem] with 1.5rem side padding */
    margin-inline: auto;
    border: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    transition:
      max-width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
      filter 0.3s ease;
  }

  .site-nav-bottom .frame-border {
    display: block;
    position: absolute;
    inset: -2px;
    width: calc(100% + 4px);
    height: calc(100% + 4px);
    pointer-events: none;
    color: var(--frame-stroke);
    transition: color 0.3s ease;
  }

  .site-nav-bottom .frame-path {
    transition:
      d 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
      fill 0.3s ease;
  }

  .site-nav-bottom .nav-inner {
    width: 100%;
    justify-content: space-between;
    padding: 10px 20px;
    transition: padding 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .site-nav-bottom .nav-logo {
    transition: opacity 0.2s ease;
  }

  .site-nav-bottom .nav-logo:hover {
    opacity: 0.72;
  }

  .site-nav-bottom .nav-links {
    width: auto;
    gap: 0.25rem;
  }

  .site-nav-bottom .nav-link {
    padding: 6px 12px;
    border-radius: 0.5rem;
    font-weight: 600;
    font-size: 0.9375rem;
    color: #4b5563; /* gray-600 */
    transition:
      color 0.2s ease,
      background-color 0.2s ease;
  }

  .site-nav-bottom .nav-link::after {
    left: 0.75rem;
    right: 0.75rem;
    bottom: 1px;
  }

  .site-nav-bottom .nav-link:hover {
    color: #111827;
    background-color: var(--pill-hover-bg);
  }

  .site-nav-bottom .nav-link.is-active {
    color: #111827;
    font-weight: 700;
    background-color: var(--pill-active-bg);
  }

  html.dark .site-nav-bottom .nav-link {
    color: #94a3b8;
  }

  html.dark .site-nav-bottom .nav-link:hover,
  html.dark .site-nav-bottom .nav-link.is-active {
    color: #ffffff;
  }

  html.sepia .site-nav-bottom .nav-link {
    color: #756045;
  }

  html.sepia .site-nav-bottom .nav-link:hover,
  html.sepia .site-nav-bottom .nav-link.is-active {
    color: #332618;
  }
}

@media (min-width: 768px) {
  .site-nav-bottom .nav-logo .logo {
    width: 7rem !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-nav-bottom .nav-shell,
  .site-nav-bottom .nav-dock,
  .site-nav-bottom .nav-inner,
  .site-nav-bottom .frame-border,
  .site-nav-bottom .frame-path {
    transition: none;
  }
}
</style>

<style>
/* Homepage scroll-state transition: as the framed sketchbook bar docks at
   top: 0, it floats cleanly over scrolling content, pulls in slightly tighter,
   raises onto a crisp shadow, and morphs its hand-drawn frame tauter. */
@media (min-width: 640px) {
  @container scroll-state(stuck: top) {
    .site-nav-bottom .nav-shell {
      padding-top: 12px;
      padding-bottom: 12px;
    }

    .site-nav-bottom .nav-dock {
      max-width: 44rem;
      filter: var(--frame-stuck-shadow);
    }

    .site-nav-bottom .nav-inner {
      padding: 8px 18px;
    }

    .site-nav-bottom .frame-border {
      color: var(--frame-stuck-stroke);
    }

    .site-nav-bottom .frame-path {
      fill: var(--frame-stuck-bg);
      d: path(
        "M14 4 Q6 4 5 12 Q4 21 4 30 Q4 40 5 48 Q6 56 15 56 Q160 56.5 310 55.8 Q490 56.5 640 55.8 Q740 56.2 785 56 Q794 56 795 48 Q796 39 796 30 Q796 20 795 12 Q794 4 785 4 Q635 3.6 475 4.4 Q310 3.6 155 4.4 Q70 3.8 14 4 Z"
      );
    }
  }
}
</style>
