<script setup>
import { computed, ref } from 'vue'
import ArrowIcon from './ArrowIcon.vue'
import ProductCard from './ProductCard.vue'
import { headings, labels } from '../data/content.js'
import { featuredProducts } from '../data/products.js'

const VISIBLE_CARDS = 3
const total = featuredProducts.length
const active = ref(0)

const visibleProducts = computed(() =>
  Array.from(
    { length: Math.min(VISIBLE_CARDS, total) },
    (_, offset) => featuredProducts[(active.value + offset) % total],
  ),
)

const position = computed(() => `${labels.offer} ${active.value + 1} ${labels.of} ${total}`)

function move(step) {
  active.value = (active.value + step + total) % total
}
</script>

<template>
  <section aria-labelledby="featured-title">
    <h2
      id="featured-title"
      class="section-heading"
    >
      {{ headings.featured }}
    </h2>
    <ul class="slides">
      <li
        v-for="(product, index) in visibleProducts"
        :key="product.id"
        class="slides__item"
      >
        <ProductCard
          :product="product"
          :featured="index === 0"
        />
      </li>
    </ul>
    <div class="controls">
      <button
        class="arrow arrow--previous"
        type="button"
        :aria-label="labels.previous"
        @click="move(-1)"
      >
        <ArrowIcon />
      </button>
      <div class="dots">
        <button
          v-for="(product, index) in featuredProducts"
          :key="product.id"
          class="dot"
          type="button"
          :aria-label="`${labels.offer} ${index + 1}: ${product.name}`"
          :aria-current="index === active ? 'true' : undefined"
          @click="active = index"
        />
      </div>
      <button
        class="arrow arrow--next"
        type="button"
        :aria-label="labels.next"
        @click="move(1)"
      >
        <ArrowIcon />
      </button>
    </div>
    <p
      class="visually-hidden"
      role="status"
    >
      {{ position }}
    </p>
  </section>
</template>

<style scoped>
.slides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--grid-gap);
}

.slides__item:nth-child(n + 3) {
  display: none;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30px;
  margin-top: 24px;
}

.arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0;
  border: 1px solid currentColor;
  border-radius: var(--radius-pill);
  background: none;
  cursor: pointer;
}

.arrow svg {
  width: 12px;
  height: 12px;
}

.arrow--previous {
  width: 36px;
  color: var(--color-muted);
}

.arrow--previous svg {
  transform: scaleX(-1);
}

.arrow--next {
  width: 51px;
  color: var(--color-yellow-soft);
}

.arrow:hover {
  border-color: var(--color-yellow-soft);
  background: var(--color-yellow-soft);
  color: var(--color-text-dark);
}

.arrow:active {
  border-color: var(--color-yellow-active);
  background: var(--color-yellow-active);
}

.dots {
  display: flex;
}

/* Видима крапка 12px, зона натискання 24px */
.dot {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.dot::before {
  width: 12px;
  height: 12px;
  border: 1px solid var(--color-muted);
  border-radius: 50%;
  content: '';
}

.dot:hover::before,
.dot[aria-current]::before {
  border-color: var(--color-yellow-soft);
}

.dot:active::before,
.dot[aria-current]::before {
  background: var(--color-yellow-soft);
}

@media (min-width: 1024px) {
  .slides {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .slides__item:first-child {
    grid-column: span 2;
  }

  .slides__item:nth-child(3) {
    display: block;
  }

  .controls {
    gap: 58px;
    margin-top: 48px;
  }

  .arrow {
    height: 54px;
    border-width: 1.5px;
  }

  .arrow svg {
    width: 20px;
    height: 20px;
  }

  .arrow--previous {
    width: 54px;
  }

  .arrow--next {
    width: 76px;
  }
}
</style>
