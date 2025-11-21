<template>
  <div class="merchant-dark p-3 analytics-dark">
    <!-- 報表切換 -->
    <!-- Tabs -->
    <ul class="nav nav-tabs mb-0">
      <li class="nav-item">
        <button class="nav-link" :class="{ active: activeTab === 'daily' }" @click="activeTab = 'daily'">
          每日營收
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="{ active: activeTab === 'product' }" @click="activeTab = 'product'">
          商品報表
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="{ active: activeTab === 'grouporder' }" @click="activeTab = 'grouporder'">
          訂單分析
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="{ active: activeTab === 'customer' }" @click="activeTab = 'customer'">
          顧客分析
        </button>
      </li>
    </ul>

    <!-- 子組件區：深色資料夾效果 -->
    <div class="tab-content dark-tab-content p-3 mb-4">
      <ProductReport v-if="activeTab === 'product'" />
      <DailyReport v-else-if="activeTab === 'daily'" />
      <OrderGroupReport v-else-if="activeTab === 'grouporder'" />
      <CustomerReport v-else-if="activeTab === 'customer'" />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import "@/assets/analytics-dark.css";
import ProductReport from "@/components/analytics/ProductReport.vue";
import DailyReport from "@/components/analytics/DailyReport.vue";
import OrderGroupReport from "@/components/analytics/OrderGroupReport.vue";
import CustomerReport from "@/components/analytics/CustomerReport.vue";

const activeTab = ref("daily");
</script>

<style scoped>
/* Dark Tabs */
.nav-tabs {
  border-bottom: 1px solid #334155;
}

.nav-tabs .nav-link {
  color: #9ca3af;
  background-color: transparent;
  border: none;
}

.nav-tabs .nav-link.active {
  color: #f9fafb;
  background-color: #1e293b;
  border: 1px solid #334155;
  border-bottom: none;
}

.dark-tab-content {
  background-color: #1e293b;
  border: 1px solid #334155;
  border-top: none;
  border-radius: 0 0 0.5rem 0.5rem;
  color: #f3f4f6;
}
</style>
