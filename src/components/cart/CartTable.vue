<template>
    <div class="table-responsive">
        <table class="table align-middle">
            <thead class="table-light">
                <tr>
                    <th style="width: 92px;">商品</th>
                    <th>品名 / 備註</th>
                    <th class="text-end" style="width: 120px;">單價</th>
                    <th class="text-center" style="width: 120px;">數量</th>
                    <th class="text-end" style="width: 140px;">小計</th>
                    <th class="text-end" style="width: 120px;">操作</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="it in items" :key="it.cartItemId">
                    <td>
                        <div class="square-img-wrapper rounded overflow-hidden">
                            <img v-if="it.image" :src="it.image" :alt="it.name" />
                        </div>
                    </td>
                    <td>
                        <div class="fw-semibold">{{ it.name }}</div>
                        <div v-if="it.note" class="text-secondary small">備註：{{ it.note }}</div>
                    </td>
                    <td class="text-end">NT$ {{ it.price }}</td>
                    <td class="text-center">{{ it.quantity }}</td>
                    <td class="text-end">NT$ {{ it.price * it.quantity }}</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-primary me-2" @click="$emit('edit', it)">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" @click="$emit('remove', it)">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            </tbody>
            <tfoot>
                <tr class="table-light">
                    <td colspan="4" class="text-end fw-semibold">總計</td>
                    <td class="text-end fw-bold">NT$ {{ total }}</td>
                    <td></td>
                </tr>
            </tfoot>
        </table>

        <div class="d-flex justify-content-end gap-2">
            <button class="btn btn-outline-secondary" @click="$emit('clear')">清空購物車</button>
            <button class="btn btn-success" @click="$emit('submit')">送出訂單</button>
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
