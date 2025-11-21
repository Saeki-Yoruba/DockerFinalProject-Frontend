<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="d-flex flex-column min-vh-100">
    <main class="flex-fill">
      <RouterView />
    </main>
  </div>
</template>

<style>
@media (max-width: 600px) {
  .Vue-Toastification__toast.my-global-toast-class {
    width: auto;
    max-width: 90vw;
    min-width: 250px;
    margin-left: auto;
    margin-right: 5px;
  }
}
</style>