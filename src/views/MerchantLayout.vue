<template>
    <div class="d-flex min-vh-100">
        <MerchantSidebar />

        <!-- 主內容 -->
        <main class="flex-grow-1 bg-light">
            <RouterView />
        </main>
    </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import MerchantSidebar from './MerchantSidebar.vue';
</script>
