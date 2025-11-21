<template>
    <div class="search-wrapper d-flex align-items-center">
        <transition name="slide-x">
            <div v-if="isActive" class="d-flex align-items-center" style="width: 200px">
                <input ref="searchInput" type="search" class="form-control form-control-sm me-2" :value="modelValue"
                    @input="$emit('update:modelValue', $event.target.value)" placeholder="搜尋餐點..." />
                <button class="btn btn-link text-dark p-0" @click="closeSearch">
                    <i class="fa fa-arrow-right"></i>
                </button>
            </div>

            <button v-else class="btn btn-link text-dark p-0" @click="openSearch">
                <i class="fa fa-search"></i>
            </button>
        </transition>
    </div>
</template>

<script setup>
import { ref, nextTick } from "vue";

defineProps({
    modelValue: { type: String, default: "" }
});
defineEmits(["update:modelValue"]);

const searchInput = ref(null);
const isActive = ref(false);

function openSearch() {
    isActive.value = true;
    nextTick(() => searchInput.value?.focus());
}

function closeSearch() {
    isActive.value = false;
    // 關閉時清空
    // emit("update:modelValue", ""); <- 如果要關閉就清除搜尋
}
</script>

<style scoped>
.search-wrapper {
    min-width: 40px;
    height: 32px;
    overflow: hidden;
    display: flex;
    justify-content: flex-end;
}

.slide-x-enter-active,
.slide-x-leave-active {
    transition: all 0.3s ease;
}

.slide-x-enter-from,
.slide-x-leave-to {
    opacity: 0;
    transform: translateX(50%);
}
</style>
