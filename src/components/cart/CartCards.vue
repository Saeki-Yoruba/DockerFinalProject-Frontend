<template>
    <div>
        <div v-for="it in items" :key="it.cartItemId" class="card mb-3 shadow-sm">
            <div class="card-body d-flex gap-3">
                <div class="square-img-wrapper flex-shrink-0 rounded overflow-hidden">
                    <img v-if="it.image" :src="it.image" :alt="it.name" />
                </div>

                <div class="flex-grow-1">
                    <div class="fw-bold">{{ it.name }}</div>
                    <div v-if="it.note" class="text-secondary small mb-1">備註：{{ it.note }}</div>
                    <div class="small text-muted">單價：NT$ {{ it.price }}</div>
                    <div class="small text-muted">數量：{{ it.quantity }}</div>
                    <div class="fw-semibold mt-1">小計：NT$ {{ it.price * it.quantity }}</div>

                    <div class="mt-2 d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary" @click="$emit('edit', it)">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" @click="$emit('remove', it)">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 總計 + 按鈕 -->
        <div class="card mt-3">
            <div class="card-body d-flex justify-content-between align-items-center">
                <div class="fw-bold">總計：NT$ {{ total }}</div>
                <div class="d-flex gap-2">
                    <button class="btn btn-outline-secondary btn-sm" @click="$emit('clear')">清空</button>
                    <button class="btn btn-success btn-sm" @click="$emit('submit')">送出訂單</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    items: { type: Array, default: () => [] },
    total: { type: Number, default: 0 }
})
defineEmits(['edit', 'remove', 'clear', 'submit'])
</script>

<style scoped>
.square-img-wrapper {
    aspect-ratio: 1/1;
    width: 72px;
    height: 72px;
    background: #f5f5f5;
}

.square-img-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
</style>
