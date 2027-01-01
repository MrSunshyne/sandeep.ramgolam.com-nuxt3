<script setup lang="ts">
defineProps<{
  tailwindClass?: string;
}>();
</script>

<template>
  <div
    :class="[tailwindClass]"
    :style="{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'space-between',
      backgroundColor: '#fafaf7',
      position: 'relative',
      overflow: 'hidden',
    }"
  >
    <svg
      width="1200"
      height="630"
      viewBox="0 0 1200 630"
      fill="none"
      :style="{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '1200px',
        height: '630px',
      }"
    >
      <circle cx="965" cy="315" r="245" fill="#ecfdf5" />
      <circle cx="1015" cy="245" r="165" fill="#fef3c7" fill-opacity="0.65" />
      <path
        d="M36 28 Q20 26 22 44 L24 586 Q22 604 42 602 L1158 604 Q1178 606 1176 584 L1178 42 Q1180 24 1158 26 L42 28 Z"
        stroke="#cbd5e1"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        fill="none"
      />
    </svg>

    <div
      :style="{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flex: 1,
        padding: '74px 36px 70px 84px',
        position: 'relative',
      }"
    >
      <p
        :style="{
          margin: 0,
          fontSize: '18px',
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#64748b',
        }"
      >
        Mauritius · Building for the web since 2009
      </p>

      <div
        :style="{
          display: 'flex',
          flexDirection: 'column',
        }"
      >
        <h1
          :style="{
            margin: 0,
            fontSize: '78px',
            fontWeight: 900,
            lineHeight: '1.04',
            letterSpacing: '-0.03em',
            color: '#0f172a',
          }"
        >
          Sandeep Ramgolam
        </h1>
        <p
          :style="{
            margin: '20px 0 0 0',
            fontSize: '38px',
            fontWeight: 700,
            lineHeight: '1.2',
            color: '#2563eb',
          }"
        >
          Web · AI · Products
        </p>
        <p
          :style="{
            margin: '18px 0 0 0',
            fontSize: '25px',
            fontWeight: 500,
            lineHeight: '1.4',
            color: '#475569',
            maxWidth: '640px',
          }"
        >
          Shipping products with AI agents, browser-native AI and UX craft.
        </p>
      </div>

      <div
        :style="{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: '16px',
        }"
      >
        <span
          :style="{
            fontSize: '22px',
            fontWeight: 700,
            color: '#0f172a',
          }"
        >
          sandeep.ramgolam.com
        </span>
        <span
          :style="{
            fontSize: '22px',
            color: '#94a3b8',
          }"
        >
          ·
        </span>
        <span
          :style="{
            fontSize: '21px',
            fontWeight: 600,
            color: '#64748b',
          }"
        >
          Google Developer Expert (Web)
        </span>
      </div>
    </div>

    <div
      :style="{
        width: '390px',
        height: '630px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingRight: '52px',
        paddingTop: '12px',
        paddingBottom: '12px',
        position: 'relative',
      }"
    >
      <img
        src="/assets/sun-bust.png"
        width="264"
        height="525"
        :style="{
          width: '264px',
          height: '525px',
          objectFit: 'contain',
        }"
      />
    </div>
  </div>
</template>
