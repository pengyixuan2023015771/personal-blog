<template>
  <section class="not-found">
    <h1>404</h1>
    <p>页面不存在，或者已经被移走了。</p>
    <RouterLink class="home-link" to="/">返回首页</RouterLink>
  </section>
</template>

<script setup lang="ts"></script>

<style scoped>
.not-found {
  padding: 4rem 1rem;
  text-align: center;
}

.not-found h1 {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.not-found p {
  margin-bottom: 2rem;
  color: var(--color-text-muted);
}

.home-link {
  display: inline-block;
  padding: 0.6rem 1.4rem;
  border-radius: 999px;
  background-color: var(--color-primary);
  color: #fff;
  text-decoration: none;
  font-weight: 600;
}
</style>
