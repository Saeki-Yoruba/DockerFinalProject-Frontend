<template>
    <div class="d-flex flex-column min-vh-100">
        <!-- Navbar -->
        <SiteNavbar />

        <!-- 內容 -->
        <RouterView />

        <!-- Footer -->
        <SiteFooter />
    </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import SiteFooter from './SiteFooter.vue';
import SiteNavbar from './SiteNavbar.vue';
</script>
