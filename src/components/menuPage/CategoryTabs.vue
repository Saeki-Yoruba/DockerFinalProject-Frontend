<template>
    <div class="mb-4 category-scroll">
        <ul class="nav nav-pills flex-nowrap">
            <li class="nav-item" v-for="cat in categories" :key="cat">
                <button class="nav-link" :class="{ active: modelValue === cat }"
                    @click="$emit('update:modelValue', cat)">
                    {{ cat }}
                </button>
            </li>
        </ul>
    </div>
</template>

<script setup>
defineProps({
    categories: { type: Array, required: true },
    modelValue: { type: String, default: "全部" }
});

defineEmits(["update:modelValue"]);
</script>

<style scoped>
.category-scroll {
    overflow-x: auto;
    overflow-y: hidden;
    white-space: nowrap;
    padding-bottom: 6px;
}

/* 滑動標籤樣式 */
.category-scroll .nav-link {
    border: 1px solid #ccc;
    color: #555;
    margin-right: 8px;
    border-radius: 20px;
    background-color: #fff;
    transition: all 0.2s ease;
}

.category-scroll .nav-link:hover {
    border-color: #888;
    color: #000;
}

.category-scroll .nav-link.active {
    background-color: #0d6efd;
    color: #fff;
    border-color: #0d6efd;
}

/* scrollbar */
.category-scroll::-webkit-scrollbar {
    height: 6px;
}

.category-scroll::-webkit-scrollbar-track {
    background: transparent;
}

.category-scroll::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 3px;
    min-width: 30px;
    max-width: 60px;
    transition: background 0.2s ease;
}

.category-scroll:hover::-webkit-scrollbar-thumb {
    background: rgba(146, 146, 146, 0.4);
}
</style>
