<template>
    <div class="banner-wrapper text-center mb-4">
        <img :src="image" :alt="title + ' Banner'" class="img-fluid w-100 d-block" />
        <div class="banner-text">
            <h1 class="display-5 fw-bold text-white">{{ title }}</h1>
        </div>
    </div>
</template>

<script setup>
defineProps({
    title: { type: String, required: true },
    image: { type: String, required: true }
});
</script>

<style scoped>
.banner-wrapper {
    position: relative;
    display: inline-block;
    width: 100%;
}

.banner-wrapper img {
    width: 100%;
    height: auto;
    object-fit: contain;
    display: block;
}

/* 桌機限制高度 */
@media (min-width: 992px) {
    .banner-wrapper img {
        max-height: 350px;
    }
}

/* 手機可以稍微高一點 */
@media (max-width: 991px) {
    .banner-wrapper img {
        max-height: 250px;
    }
}

.banner-text {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
}

.banner-text h1 {
    color: #fff;
    text-shadow: 2px 2px 5px rgba(0, 0, 0, 0.6);
}
</style>
