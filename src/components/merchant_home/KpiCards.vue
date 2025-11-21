<template>
  <section class="mb-4">
    <div class="row g-3 row-cols-1 row-cols-sm-2 row-cols-lg-4">
      <div class="col" v-for="card in kpis" :key="card.label">
        <div class="card kpi-card bg-panel h-100">
          <div class="card-body d-flex align-items-center">
            <div class="kpi-icon me-3 d-flex align-items-center justify-content-center rounded-3">
              <i :class="card.icon"></i>
            </div>
            <div class="flex-grow-1">
              <div class="text-secondary small">{{ card.label }}</div>
              <div class="fs-4 fw-semibold">{{ card.value }}</div>
            </div>
            <div class="small text-secondary">{{ card.sublabel }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/plugins/axios";

const kpis = ref([
  { label: "今日營收", value: "0", sublabel: "TWD", icon: "fa fa-dollar-sign" },
  { label: "待處理訂單", value: "0", sublabel: "筆", icon: "fa fa-receipt" },
  {
    label: "使用中桌數",
    value: "0",
    sublabel: "桌",
    icon: "fa fa-user-friends",
  },
  { label: "今日預約", value: "0", sublabel: "組", icon: "fa fa-calendar-day" },
]);

async function fetchTodayRevenue() {
  const today = new Date().toISOString().split("T")[0];
  try {
    const res = await api.get(`/analytics/daily/${today}`);
    kpis.value[0].value = res.data.dailyRevenue.toLocaleString();
  } catch (err) {
    if (err.response && err.response.status === 404) {
      kpis.value[0].value = "0";
    } else {
      console.error("取得今日營收失敗", err);
    }
  }
}

async function fetchActiveOrders() {
  try {
    const res = await api.get("/qr/active-orders");
    const groups = res.data || [];
    // 統計有「已提交訂單」的群組
    const pendingCount = groups.filter(
      (g) => g.submittedOrdersCount > 0
    ).length;
    kpis.value[1].value = pendingCount;
  } catch (err) {
    console.error("取得待處理訂單失敗", err);
  }
}

async function fetchTodayReservations() {
  const today = new Date().toISOString().split("T")[0];
  try {
    const res = await api.get("/reservations/pos/list", {
      params: { reservationDate: today, page: 0, size: 1 },
    });
    kpis.value[3].value = res.data.totalElements;
  } catch (err) {
    console.error("取得今日預約失敗", err);
  }
}

async function fetchDiningTables() {
  try {
    const res = await api.get("/restaurantTable/list");
    console.log(res)
    const tables = res.data || [];
    // 統計非 empty 的桌數
    const occupiedCount = tables.filter(
      (t) => t.isAvailable !== "empty"
    ).length;
    kpis.value[2].value = occupiedCount;
  } catch (err) {
    console.error("取得餐桌狀態失敗", err);
  }
}

onMounted(() => {
  fetchTodayRevenue();
  fetchActiveOrders();
  fetchTodayReservations();
  fetchDiningTables();
});
</script>

<style scoped>
.bg-panel {
  background: #111827;
  border: 1px solid #1f2937;
}

.kpi-card {
  border-radius: 12px;
}

.kpi-icon {
  width: 44px;
  height: 44px;
  background: #0b1220;
  color: #93c5fd;
  border: 1px solid #1f2937;
}

.fw-semibold {
  color: #5e89e0;
}
</style>
