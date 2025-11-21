<template>
  <footer class="bg-dark text-light mt-auto pt-4">
    <!-- 上層工具列 -->
    <div class="border-bottom border-secondary pb-3">
      <div class="container footer-inner">
        <div
          class="d-flex flex-column flex-md-row align-items-center justify-content-between text-center text-md-start gap-3">

          <!-- 左：店名 + 簡介 -->
          <div>
            <h5 class="fw-bold mb-1">🍽 {{ store.name }}</h5>
            <p class="small text-light-50 mb-0">
              提供美味料理與線上點餐服務。
            </p>
          </div>

          <!-- 右：店家資訊 -->
          <ul class="list-unstyled small mb-0 store-info">
            <li>
              <i class="fa-solid fa-location-dot"></i>
              <span>{{ store.address }}</span>
            </li>
            <li>
              <i class="fa-solid fa-phone"></i>
              <span>{{ store.phone }}</span>
            </li>
            <li>
              <i class="fa-regular fa-clock"></i>
              <span class="hours">{{ store.hours }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 底部版權列 -->
    <div class="container footer-inner">
      <div
        class="d-flex flex-column flex-md-row align-items-center justify-content-between py-3 small text-center text-md-start gap-2">
        <div>
          © {{ year }} {{ project.name }} —
          <span class="opacity-75">{{ project.team }}</span>
        </div>
        <div class="opacity-75">部分料理圖片引用自 農林水産省「うちの郷土料理」</div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import api from '@/plugins/axios'

const store = ref({
  name: '',
  phone: '',
  address: '',
  hours: '',
})

const project = {
  name: '線上點餐系統',
  team: 'EEIT200 期末專題第 1 組',
}

const year = computed(() => new Date().getFullYear())

onMounted(async () => {
  try {
    const res = await api.get('/store')
    store.value = {
      ...res.data,
      hours: '11:00 - 15:00\n17:00 - 21:00',
    }
  } catch (err) {
    store.value = {
      name: import.meta.env.VITE_STORE_NAME || '範例餐館',
      address: import.meta.env.VITE_STORE_ADDR || '台北市大安區復興南路一段390號2F',
      phone: import.meta.env.VITE_STORE_PHONE || '02-1234-5678',
      hours: import.meta.env.VITE_STORE_HOURS || '11:00 - 15:00\n17:00 - 21:00',
    }
  }
})
</script>

<style scoped>
.footer-inner {
  max-width: 1020px;
  margin: 0 auto;
}

.text-light-50 {
  color: rgba(255, 255, 255, 0.7) !important;
}

.hours {
  white-space: pre-line;
}

@media (min-width: 768px) {
  .store-info {
    list-style: none;
    padding-left: 0;
    margin-bottom: 0;
  }

  .store-info li {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    line-height: 1.6;
  }

  .store-info i {
    width: 1.25rem;
    text-align: center;
    flex-shrink: 0;
    margin-top: 0.2rem;
  }

  .store-info span {
    flex: 1;
    display: block;
    white-space: pre-line;
    padding-left: 0.25rem;
  }
}

/* 手機版調整 */
@media (max-width: 767px) {
  .footer-inner .d-flex {
    flex-direction: column !important;
    text-align: center;
    gap: 1rem;
  }

  .store-info {
    margin-top: 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
    max-width: 300px;
    margin-left: auto;
    margin-right: auto;
    text-align: left;
    width: 100%;
  }

  .store-info li {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    margin-bottom: 0.4rem;
  }

  .store-info i {
    flex-shrink: 0;
    margin-top: 0.2rem;
  }

  .store-info span {
    flex: 1;
    word-break: break-word;
  }
}
</style>
