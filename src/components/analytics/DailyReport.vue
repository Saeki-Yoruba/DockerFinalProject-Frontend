<template>
  <div class="daily-report container-fluid py-4">
    <!-- Filters (改小工具列風格) -->
    <div class="card shadow-sm mb-3 dark-card filter-card">
      <div class="card-body py-2">
        <DailyReportFilters v-model:mode="mode" v-model:filters="filters" @search="fetchReport" />
      </div>
    </div>

    <!-- KPI Cards -->
    <div v-if="hasSearched && kpiData" class="row g-3 mb-3">
      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <KpiCard icon="fa fa-sack-dollar" title="總營收" :value="kpiData.totalRevenue" suffix="元" color="text-success" />
        </div>
        <div class="col-md-4">
          <KpiCard icon="fa fa-receipt" title="總訂單數" :value="kpiData.totalOrders" suffix="單" color="text-info" />
        </div>
        <div class="col-md-4">
          <KpiCard icon="fa fa-coins" title="平均訂單金額" :value="kpiData.avgOrderValue" suffix="元" color="text-warning" />
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div v-if="hasSearched && showCharts" class="row g-3 mb-3">
      <div class="col-md-6">
        <div class="card shadow-sm dark-card h-100">
          <div class="card-header">
            <i class="fa fa-chart-bar me-2"></i> 營收排行
          </div>
          <div class="card-body chart-body">
            <BaseHorizontalBarChart :labels="barChartData.labels" :data="barChartData.data" :y-label="yLabel"
              unit="元" />
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card shadow-sm dark-card h-100">
          <div class="card-header">
            <i class="fa fa-chart-line me-2"></i> 營收趨勢
          </div>
          <div class="card-body chart-body">
            <BaseLineChart :labels="lineChartData.labels" :data="lineChartData.data" :y-label="yLabel" unit="元" />
          </div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div v-if="hasSearched && tableData.length && mode !== 'day'" class="card shadow-sm dark-card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h6 class="mb-0">每日營收明細</h6>
        <button class="btn btn-outline-primary btn-sm">
          <i class="fa fa-download me-1"></i> 匯出 CSV
        </button>
      </div>
      <div class="card-body p-0">
        <table class="table table-dark table-striped table-hover align-middle mb-0">
          <thead>
            <tr>
              <th>日期</th>
              <th>營收</th>
              <th>訂單數</th>
              <th>平均訂單金額</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in tableData" :key="item.orderDate">
              <td>{{ item.orderDate }}</td>
              <td>{{ item.dailyRevenue }}</td>
              <td>{{ item.orderCount }}</td>
              <td>{{ item.avgOrderValue }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { DarkSwal } from "@/plugins/swal"
import DailyReportFilters from "./children/DailyReportFilters.vue";
import KpiCard from "./children/KpiCard.vue";
import BaseHorizontalBarChart from "./charts/BaseHorizontalBarChart.vue";
import BaseLineChart from "./charts/BaseLineChart.vue";
import modesConfig from "@/utils/reportModes";
import dayjs from "dayjs";
import api from "@/plugins/axios";

const mode = ref("day");
const filters = ref({
  date: dayjs().format("YYYY-MM-DD"),
  startDate: "",
  endDate: "",
});
const tableData = ref([]);
const kpiData = ref(null);
const hasSearched = ref(false);
const showCharts = ref(false);

// === KPI & 圖表 ===
const yLabel = computed(() => "營收 (元)");

/**
 * 營收排行（取前 5 筆，依 dailyRevenue DESC 排序）
 */
const barChartData = computed(() => {
  if (mode.value !== "range" || !tableData.value.length) return { labels: [], data: [] };

  const top5 = [...tableData.value]
    .sort((a, b) => b.dailyRevenue - a.dailyRevenue)
    .slice(0, 5);

  return {
    labels: top5.map((d) => d.orderDate),
    data: top5.map((d) => d.dailyRevenue),
  };
});

/**
 * 營收趨勢（依原始順序顯示）
 */
const lineChartData = computed(() => {
  if (!tableData.value.length) return { labels: [], data: [] };

  const sorted = [...tableData.value].sort(
    (a, b) => new Date(a.orderDate) - new Date(b.orderDate)
  );

  return {
    labels: sorted.map((d) => d.orderDate),
    data: sorted.map((d) => d.dailyRevenue),
  };
});

// === 查詢 ===
async function fetchReport() {
  try {
    const config = modesConfig[mode.value];
    const endpoint = config.endpoint(filters.value);

    let res;
    if (typeof endpoint === "string") {
      res = await api.get(endpoint);
      tableData.value = res.data ? [res.data] : [];
    } else {
      res = await api.post(endpoint.url, endpoint.body);
      tableData.value = res.data?.content ?? (Array.isArray(res.data) ? res.data : []);
    }

    // KPI
    if (tableData.value.length) {
      const totalRevenue = tableData.value.reduce(
        (sum, d) => sum + Number(d.dailyRevenue),
        0
      );
      const totalOrders = tableData.value.reduce(
        (sum, d) => sum + Number(d.orderCount),
        0
      );
      const avgOrderValue =
        totalOrders > 0 ? Number((totalRevenue / totalOrders).toFixed(2)) : 0;

      kpiData.value = { totalRevenue, totalOrders, avgOrderValue };
    } else {
      kpiData.value = null;
    }

    // 單日 → 只顯示 KPI
    showCharts.value = mode.value === "range";
    hasSearched.value = true;
  } catch (err) {
    console.error("查詢每日營收失敗", err);

    if (err.response?.status === 404) {
      DarkSwal.fire({
        toast: true,
        position: "top-end",
        icon: "warning",
        title: "查無資料",
        showConfirmButton: false,
        timer: 3000,
      });
    } else {
      DarkSwal.fire({
        icon: "error",
        title: "系統錯誤",
        text: "請稍後再試，或聯絡管理員。",
        confirmButtonColor: "#ef4444",
      });
    }
  }
}

watch(mode, (newMode, oldMode) => {
  if (newMode !== oldMode) {
    hasSearched.value = false;
    kpiData.value = null;
    tableData.value = [];
    showCharts.value = false;

    if (newMode === "day") {
      filters.value = {
        date: dayjs().format("YYYY-MM-DD"),
        startDate: "",
        endDate: ""
      };
    } else if (newMode === "range") {
      filters.value = {
        date: "",
        startDate: dayjs().subtract(6, "day").format("YYYY-MM-DD"),
        endDate: dayjs().format("YYYY-MM-DD")
      };
    }
  }
});
</script>

<style scoped>
.btn-group .btn {
  min-width: 100px;
}

.chart-body {
  background-color: #1c222c;
  border-radius: 0 0 7px 7px;
}

/* 卡片樣式 */
.dark-card {
  background-color: #1e293b;
  color: #f1f5f9;
  border-radius: 12px;
  border: 1px solid #334155;
}

.dark-card .card-header {
  background-color: #0f172a;
  color: #e2e8f0;
  font-weight: 600;
  border-bottom: 1px solid #334155;
}

/* Filters 工具列縮小 */
.filter-card {
  border-left: 4px solid #3b82f6;
}

.filter-card .card-body {
  padding: 0.75rem 1rem;
}
</style>
