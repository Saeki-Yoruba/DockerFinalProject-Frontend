<template>
    <div class="popular-products my-5 d-flex justify-content-center gap-4 flex-wrap">
        <div class="bubble-container text-center" v-for="(item, idx) in products" :key="item.productId">
            <div class="bubble" :style="{ animationDelay: `${idx * 0.8}s` }">
                <img :src="item.image || '/images/placeholder.png'" :alt="item.productName" />
            </div>
            <p class="mt-2 text-muted">{{ item.productName }}</p>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import api from "@/plugins/axios"
import { useToast } from "vue-toastification"

const products = ref([])
const toast = useToast()

// 取得後端前 3 名商品
async function fetchTop3Products() {
    try {
        const { data } = await api.get("/analytics/product/top3")
        products.value = data || []
    } catch (err) {
        console.error("載入人氣商品失敗:", err)
        toast.error("載入人氣商品失敗，請稍後再試")
    }
}

onMounted(() => {
    fetchTop3Products()
})
</script>

<style scoped>
.popular-products {
    display: flex;
    justify-content: center;
    gap: 1rem;
}

@media (max-width: 576px) {
    .popular-products .bubble-container {
        display: none;
        /* 預設隱藏全部 */
    }

    .popular-products .bubble-container:first-child {
        display: flex;
        /* 手機只顯示第一個 */
    }
}

.bubble-container {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.bubble {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
    overflow: hidden;
    animation: floatY 6s ease-in-out infinite alternate;
}

.bubble img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

/* 上下漂浮動畫 */
@keyframes floatY {
    from {
        transform: translateY(0);
    }

    to {
        transform: translateY(-14px);
    }
}
</style>
