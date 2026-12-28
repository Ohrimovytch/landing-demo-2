<script setup>
import { categories } from '../data/categories.js'
import { headings, labels } from '../data/content.js'
</script>

<template>
  <nav :aria-label="headings.categories">
    <ul class="categories">
      <li
        v-for="category in categories"
        :key="category.id"
      >
        <a
          class="category"
          :href="category.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="category__name">{{ category.name }}</span>
          <span class="visually-hidden">{{ labels.newTab }}</span>
          <img
            class="category__image"
            :src="category.image"
            :alt="category.alt"
            width="238"
            height="249"
            loading="lazy"
          >
        </a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.categories {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.category {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  height: 64px;
  padding: 8px 10px 8px 14px;
  border: 1px solid var(--color-pill-border);
  border-radius: var(--radius-pill);
  background: radial-gradient(circle at 80% 50%, var(--color-pill-shade), transparent 60%) var(--color-pill);
  font-family: var(--font-display);
  font-size: clamp(0.75rem, 3.6vw, 0.875rem);
  font-weight: 700;
  text-decoration: none;
}

.category:hover {
  background-color: var(--color-pill-hover);
}

.category:active {
  border-color: var(--color-yellow-soft);
}

.category__image {
  flex: none;
  width: auto;
  height: 100%;
}

@media (min-width: 768px) {
  .categories {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .category {
    gap: 8px;
    height: 92px;
    padding: 10px 24px;
    font-size: 1rem;
  }
}

@media (min-width: 1440px) {
  .categories {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .category {
    padding: 12px 20px 12px 24px;
  }
}
</style>
