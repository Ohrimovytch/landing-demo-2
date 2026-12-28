<script setup>
import bg375 from '../../assets/WEBP/BG_375.webp'
import bg1920 from '../../assets/WEBP/BG_1920.webp'
import bg2560 from '../../assets/WEBP/BG_2560.webp'
import bg4840 from '../../assets/WEBP/BG_4840.webp'
</script>

<template>
  <picture>
    <source
      media="(min-width: 2561px)"
      :srcset="bg4840"
    >
    <source
      media="(min-width: 1921px)"
      :srcset="bg2560"
    >
    <source
      media="(min-width: 1024px)"
      :srcset="bg1920"
    >
    <img
      class="background"
      :src="bg375"
      alt=""
      loading="lazy"
    >
  </picture>
</template>

<style scoped>
.background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
</style>
