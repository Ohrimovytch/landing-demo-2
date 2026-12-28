<script setup>
import banner375 from '../../assets/optimized/Banner_375.webp'
import banner1920 from '../../assets/optimized/Banner_1920.webp'
import banner2560 from '../../assets/optimized/Banner_2560.webp'
import banner4840 from '../../assets/optimized/Banner_4840.webp'
import sale from '../../assets/optimized/Sale.svg'
import { hero } from '../data/content.js'
import { useWideImage } from '../composables/useWideImage.js'

const { pageLoaded, wideMedia } = useWideImage()
</script>

<template>
  <section
    class="hero"
    aria-labelledby="hero-title"
  >
    <picture>
      <source
        v-if="pageLoaded"
        :media="wideMedia"
        :srcset="banner4840"
        width="4840"
        height="897"
      >
      <source
        media="(min-width: 1921px)"
        :srcset="banner2560"
        width="2560"
        height="897"
      >
      <source
        media="(min-width: 600px)"
        :srcset="banner1920"
        width="1920"
        height="897"
      >
      <img
        class="hero__image"
        :src="banner375"
        width="375"
        height="618"
        :alt="hero.imageAlt"
        fetchpriority="high"
      >
    </picture>
    <div class="container hero__content">
      <p class="hero__eyebrow">
        {{ hero.eyebrow }}
      </p>
      <h1
        id="hero-title"
        class="hero__title"
      >
        <template
          v-for="line in hero.titleLines"
          :key="line"
        >
          <span>{{ line }}</span>{{ ' ' }}
        </template>
      </h1>
      <img
        class="hero__sale"
        :src="sale"
        width="302"
        height="84"
        :alt="hero.saleAlt"
      >
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  aspect-ratio: 375 / 618;
  overflow: hidden;
}

.hero__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero__content {
  position: relative;
  padding-top: 10vw;
  padding-inline: 8.5vw;
}

.hero__eyebrow {
  width: fit-content;
  padding: 0.65em 1.3em;
  border: 1px solid var(--color-yellow-soft);
  border-radius: var(--radius-pill);
  color: var(--color-yellow-soft);
  font-family: var(--font-accent);
  font-size: 3.1vw;
  font-weight: 800;
  line-height: 0.9;
  text-transform: uppercase;
}

.hero__title {
  margin-block: 5.3vw;
  font-family: var(--font-display);
  font-size: 11.4vw;
  font-weight: 700;
  line-height: 0.9;
}

.hero__title span {
  display: block;
}

.hero__sale {
  width: 38.6vw;
  height: auto;
}

/* Мобільний банер вертикальний, тож горизонтальний вмикається раніше за 768px */
@media (min-width: 600px) {
  .hero {
    aspect-ratio: 1920 / 897;
  }

  .hero__content {
    padding-top: min(8.6vw, 165px);
    padding-inline: var(--gutter);
  }

  .hero__eyebrow {
    font-size: clamp(0.6875rem, 1.1vw, 1.3125rem);
  }

  .hero__title {
    margin-block: min(2vw, 38px);
    font-size: min(4vw, 77px);
  }

  .hero__sale {
    width: min(13.7vw, 262px);
  }
}

@media (min-width: 1024px) {
  .hero__eyebrow {
    border-width: 2px;
  }
}

@media (min-width: 1921px) {
  .hero {
    aspect-ratio: auto;
    height: 897px;
  }
}
</style>
