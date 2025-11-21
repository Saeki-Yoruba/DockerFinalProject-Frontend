<template>
  <main class="user-home">
    <!-- 裝飾背景圖：不影響點擊、位於內容下層 -->
    <img src="/images/Coffee.png" alt="" aria-hidden="true" class="deco deco-left" />
    <img src="/images/GiantIceCream.png" alt="" aria-hidden="true" class="deco deco-right" />

    <div class="content container py-5">
      <!-- Hero -->
      <HeroSection :store="store" />

      <!-- 人氣商品泡泡 -->
      <PopularProductBubble image="/images/popular-product.png" title="人氣咖啡" />

      <!-- 快速入口 -->
      <ActionButtons />
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue"
import api from "@/plugins/axios"

import HeroSection from "@/components/home/HeroSection.vue"
import PopularProductBubble from "@/components/home/PopularProductBubble.vue"
import ActionButtons from "@/components/home/ActionButtons.vue"

const store = ref({
  name: "",
  description: "",
  welcomeMessage: "",
})

onMounted(async () => {
  try {
    const res = await api.get("/store")
    store.value = { ...res.data }
  } catch (err) {
    store.value = {
      name: "範例餐館",
      description: "好好吃",
      welcomeMessage: "歡迎光臨",
    }
  }
})
</script>

<style scoped>
.user-home {
  position: relative;
  overflow: hidden;
  min-height: 60vh;
}

/* 讓主要內容浮在裝飾圖上方 */
.content {
  position: relative;
  z-index: 1;
}

/* === 裝飾圖共用樣式 === */
.deco {
  position: absolute;
  z-index: 0;
  opacity: .2;
  pointer-events: none;
  animation: floatY var(--float-duration, 10s) ease-in-out infinite alternate;
  filter: saturate(.95) contrast(1.03);
}

.deco-left {
  left: max(10px, -6vw);
  top: 6vh;
  width: clamp(260px, 22vw, 440px);
  --float-duration: 11s;
}

.deco-right {
  right: max(50px, -6vw);
  bottom: 2vh;
  width: clamp(260px, 20vw, 400px);
  animation-delay: 1.2s;
  --float-duration: 9s;
}

/* 上下漂浮動畫 */
@keyframes floatY {
  from {
    transform: translateY(0);
  }

  to {
    transform: translateY(-18px);
  }
}
</style>
