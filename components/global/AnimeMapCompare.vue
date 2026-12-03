<script setup lang="ts">
interface Scene {
  id: string;
  title: string;
  caption: string;
  before: string;
  after: string;
}

const SCENES: Scene[] = [
  {
    id: "port-louis",
    title: "Port Louis",
    caption:
      "Capital CBD, Place d'Armes, Caudan Waterfront, and harbour piers locked 1:1 to real building footprints.",
    before: "/content/images/2026/12/anime-map/compare-port-louis-before.webp",
    after: "/content/images/2026/12/anime-map/compare-port-louis-after.webp",
  },
  {
    id: "signal-mountain",
    title: "Signal Mountain",
    caption:
      "Bell Village foothills climbing up to a carved Mauritian wildlife cliff face (Giant Tortoise, Kestrel, and Dodo).",
    before:
      "/content/images/2026/12/anime-map/compare-signal-mountain-before.webp",
    after:
      "/content/images/2026/12/anime-map/compare-signal-mountain-after.webp",
  },
  {
    id: "pieter-both",
    title: "Pieter Both",
    caption:
      "The balanced summit boulder, golden-amber volcanic cliffs, and forested ridges of the Moka Range.",
    before: "/content/images/2026/12/anime-map/compare-pieter-both-before.webp",
    after: "/content/images/2026/12/anime-map/compare-pieter-both-after.webp",
  },
  {
    id: "grand-baie",
    title: "Grand Baie",
    caption:
      "Northern coastal village, sandy shoreline, and turquoise Indian Ocean lagoon.",
    before: "/content/images/2026/12/anime-map/compare-grand-baie-before.webp",
    after: "/content/images/2026/12/anime-map/compare-grand-baie-after.webp",
  },
  {
    id: "mare-aux-vacoas",
    title: "Mare aux Vacoas",
    caption:
      "Mauritius's largest highland reservoir, draped from exact 1 m OpenStreetMap shoreline polygons.",
    before:
      "/content/images/2026/12/anime-map/compare-mare-aux-vacoas-before.webp",
    after:
      "/content/images/2026/12/anime-map/compare-mare-aux-vacoas-after.webp",
  },
];

const activeIndex = ref(0);
const pos = ref(48);
const dragging = ref(false);
const frame = ref<HTMLElement | null>(null);

const activeScene = computed(() => SCENES[activeIndex.value] ?? SCENES[0]!);

function setPos(next: number) {
  pos.value = Math.max(2, Math.min(98, next));
}

function updateFromClientX(clientX: number) {
  if (!frame.value) return;
  const rect = frame.value.getBoundingClientRect();
  if (rect.width <= 0) return;
  setPos(((clientX - rect.left) / rect.width) * 100);
}

function onPointerDown(e: PointerEvent) {
  dragging.value = true;
  (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
  updateFromClientX(e.clientX);
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return;
  updateFromClientX(e.clientX);
}

function onPointerUp() {
  dragging.value = false;
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    setPos(pos.value - 4);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    setPos(pos.value + 4);
  }
}
</script>

<template>
  <figure class="not-prose anime-compare my-8">
    <div
      class="anime-compare-tabs"
      role="tablist"
      aria-label="Mauritius scenes"
    >
      <button
        v-for="(scene, idx) in SCENES"
        :key="scene.id"
        type="button"
        role="tab"
        class="anime-compare-tab"
        :class="{ active: idx === activeIndex }"
        :aria-selected="idx === activeIndex"
        @click="activeIndex = idx"
      >
        {{ scene.title }}
      </button>
    </div>

    <div
      ref="frame"
      class="anime-compare-frame"
      :class="{ dragging }"
      :style="{ '--wipe': `${pos}%` }"
      role="slider"
      tabindex="0"
      aria-label="Drag to compare 3D semantic whitebox and anime LoRA output"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(pos)"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @keydown="onKeyDown"
    >
      <img
        class="anime-compare-img"
        :src="activeScene.before"
        :alt="`${activeScene.title} — 3D semantic whitebox render`"
        width="1024"
        height="1024"
        draggable="false"
      />
      <img
        class="anime-compare-img anime-compare-after"
        :src="activeScene.after"
        :alt="`${activeScene.title} — hand-inked anime LoRA output`"
        width="1024"
        height="1024"
        draggable="false"
      />

      <span class="anime-compare-pill left">3D Whitebox</span>
      <span class="anime-compare-pill right">Anime LoRA</span>

      <div class="anime-compare-divider" aria-hidden="true">
        <div class="anime-compare-knob">◄ ►</div>
      </div>
    </div>

    <figcaption class="anime-compare-caption">
      <strong>{{ activeScene.title }}</strong> — {{ activeScene.caption }}
      <span class="anime-compare-hint">Drag slider or use ← / → keys</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.anime-compare {
  width: 100%;
}

.anime-compare-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 0.75rem;
}

.anime-compare-tab {
  appearance: none;
  border: 1px solid #d1d5db;
  background: #f8fafc;
  color: #475569;
  padding: 0.4rem 0.85rem;
  border-radius: 9999px;
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition:
    background-color 140ms ease,
    color 140ms ease,
    border-color 140ms ease;
}

.anime-compare-tab:hover {
  border-color: #94a3b8;
  color: #0f172a;
}

.anime-compare-tab.active {
  background: #0f172a;
  border-color: #0f172a;
  color: #fff;
}

html.dark .anime-compare-tab {
  border-color: #334155;
  background: #1e293b;
  color: #cbd5e1;
}

html.dark .anime-compare-tab:hover {
  border-color: #64748b;
  color: #f8fafc;
}

html.dark .anime-compare-tab.active {
  background: #f8fafc;
  border-color: #f8fafc;
  color: #0f172a;
}

html.sepia .anime-compare-tab {
  border-color: #d6c5a3;
  background: #f6eedc;
  color: #5c4932;
}

html.sepia .anime-compare-tab.active {
  background: #433422;
  border-color: #433422;
  color: #fdf8ee;
}

.anime-compare-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 0.875rem;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.14);
  background: #102530;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
  cursor: ew-resize;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}

.anime-compare-frame:focus-visible {
  outline: 2px solid #29b8cc;
  outline-offset: 2px;
}

html.dark .anime-compare-frame {
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
}

.anime-compare-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0 !important;
  object-fit: cover;
  display: block;
  pointer-events: none;
}

.anime-compare-after {
  clip-path: inset(0 0 0 var(--wipe, 48%));
}

.anime-compare-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--wipe, 48%);
  width: 2px;
  transform: translateX(-1px);
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.55);
  pointer-events: none;
}

.anime-compare-knob {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  background: rgba(255, 250, 242, 0.96);
  color: #1f1710;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: -1px;
  border: 1px solid rgba(0, 0, 0, 0.14);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
}

.anime-compare-pill {
  position: absolute;
  top: 0.75rem;
  padding: 0.32rem 0.65rem;
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.74);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  pointer-events: none;
}

.anime-compare-pill.left {
  left: 0.75rem;
}

.anime-compare-pill.right {
  right: 0.75rem;
  background: rgba(232, 106, 51, 0.88);
}

.anime-compare-caption {
  margin-top: 0.65rem;
  font-size: 0.875rem;
  line-height: 1.45;
  color: #64748b;
}

.anime-compare-caption strong {
  color: #0f172a;
}

html.dark .anime-compare-caption {
  color: #94a3b8;
}

html.dark .anime-compare-caption strong {
  color: #f1f5f9;
}

html.sepia .anime-compare-caption {
  color: #6e5a40;
}

html.sepia .anime-compare-caption strong {
  color: #433422;
}

.anime-compare-hint {
  display: inline-block;
  margin-left: 0.35rem;
  opacity: 0.75;
  font-size: 0.8125rem;
}
</style>
