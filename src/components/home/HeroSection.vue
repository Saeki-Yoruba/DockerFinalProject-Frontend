<template>
    <div class="hero card border-0 mx-auto mb-4 shadow-sm">
        <div class="card-body p-4 p-md-5 text-center">
            <h1 class="display-5 fw-bold mb-3">{{ store.name }}</h1>
            <h2 class="h6 text-muted mb-3">{{ store.welcomeMessage }}</h2>
            <p class="lead mb-0">{{ store.description }}</p>
        </div>
    </div>
</template>

<script setup>
defineProps({
    store: {
        type: Object,
        required: true
    }
})
</script>

<style scoped>
.hero {
    background: transparent !important;
    /* 移除白色背景 */
    box-shadow: none !important;
    /* 移除陰影 */
}
</style>
