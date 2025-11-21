<template>
  <div class="container-fluid py-4">
    <!-- 篩選器 -->
    <div class="d-flex align-items-center gap-3 mb-4">
      <select v-model="mode" class="form-select w-auto" @change="loadReport">
        <option value="date">日報</option>
        <option value="month">月報</option>
        <option value="year">年報</option>
      </select>

      <!-- 日報 -->
      <DatePicker v-if="mode === 'date'" v-model:value="filters.date" type="date" format="YYYY-MM-DD"
        value-type="format" class="dark-input w-auto" :clearable="false" :disabled-date="disableFuture"
        placeholder="選擇日期" @change="loadReport" />

      <!-- 月報 -->
      <DatePicker v-if="mode === 'month'" v-model:value="filters.month" type="month" format="YYYY-MM"
        value-type="format" class="dark-input w-auto" :clearable="false" :disabled-date="disableFuture"
        placeholder="選擇月份" @change="loadReport" />

      <!-- 年報 -->
      <DatePicker v-if="mode === 'year'" v-model:value="filters.year" type="year" format="YYYY" value-type="format"
        class="dark-input w-auto" :clearable="false" :disabled-date="disableFuture" placeholder="選擇年份"
        @change="loadReport" />
    </div>

    <!-- 標題 -->
    <h5 class="mb-4">
      <i class="fa fa-chart-pie me-2"></i>
      {{ currentTitle }}
    </h5>

    <!-- Loading 狀態 -->
    <div v-if="loading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">載入中...</span>
      </div>
    </div>

    <!-- KPI 卡片 -->
    <div class="row g-3 mb-4" v-else-if="report?.kpi">
      <div class="col-md-3">
        <KpiCard icon="fa fa-users" title="群組數" :value="report.kpi.groupCount" />
      </div>
      <div class="col-md-3">
        <KpiCard icon="fa fa-sack-dollar" title="總營收" :value="report.kpi.totalRevenue" />
      </div>
      <div class="col-md-3">
        <KpiCard icon="fa fa-chart-line" title="平均桌次金額" :value="report.kpi.avgRevenue.toFixed(2)" />
      </div>
      <div class="col-md-3">
        <KpiCard icon="fa fa-clock" title="平均用餐時長 (分鐘)" :value="report.kpi.avgDuration.toFixed(1)" />
      </div>
    </div>

    <div class="row g-3" v-if="!loading && report?.periodDistribution">
      <!-- 時段分布圖 -->
      <div class="col-md-6">
        <div class="card shadow-sm h-100 dark-card">
          <div class="card-header">
            <i class="fa fa-clock me-2"></i> 時段分布
          </div>
          <div class="card-body">
            <PeriodDistributionChart v-if="report?.periodDistribution" :dist="report.periodDistribution" />
            <p v-else class="text-muted text-center mb-0">暫無資料</p>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card shadow-sm h-100 dark-card">
          <div class="card-header">
            <i class="fa fa-line-chart me-2"></i> 營收趨勢
          </div>
          <div class="card-body">
            <RevenueTrendChart v-if="trend" :trend="trend" :mode="mode" />
            <p v-else class="text-muted text-center mb-0">暫無資料</p>
          </div>
        </div>
      </div>

      <!-- 桌位排行 -->
      <div class="col-12" v-if="report?.topTables?.length">
        <div class="card shadow-sm h-100 dark-card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="fa fa-table me-2"></i> 桌位營收排行 (Top 5)</span>
            <small class="text-muted">單位：元</small>
          </div>
          <div class="card-body p-0">
            <table class="table table-striped table-dark mb-0">
              <thead>
                <tr>
                  <th @click="toggleSort('tableId')" style="cursor: pointer">
                    桌號
                    <i v-if="sortBy === 'tableId' && sortOrder === 'asc'" class="fa fa-arrow-up ms-1"></i>
                    <i v-if="sortBy === 'tableId' && sortOrder === 'desc'" class="fa fa-arrow-down ms-1"></i>
                  </th>
                  <th @click="toggleSort('revenue')" style="cursor: pointer; width: 50%">
                    營收
                    <span class="sort-icon">
                      <i v-if="sortBy === 'revenue' && sortOrder === 'asc'" class="fa fa-arrow-up"></i>
                      <i v-else-if="sortBy === 'revenue' && sortOrder === 'desc'" class="fa fa-arrow-down"></i>
                      <i v-else class="fa fa-arrow-up invisible"></i>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="t in sortedTables" :key="t.tableId">
                  <td>桌號 {{ t.tableId }}</td>
                  <td>{{ t.revenue.toLocaleString() }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import {
  fetchGroupOrdersReport,
  fetchRevenueTrend,
} from "@/services/analyticsService";
import DatePicker from "vue-datepicker-next";
import "vue-datepicker-next/index.css";
import KpiCard from "@/components/analytics/children/KpiCard.vue";
import PeriodDistributionChart from "@/components/analytics/charts/PeriodDistributionChart.vue";
import RevenueTrendChart from "@/components/analytics/charts/RevenueTrendChart.vue";
import { useToast } from "vue-toastification";

const report = ref(null);
const trend = ref(null);
const loading = ref(false);
const mode = ref("date"); // 預設日報
const toast = useToast();
const sortBy = ref("revenue");
const sortOrder = ref("desc");

const filters = ref({
  date: new Date(new Date().setDate(new Date().getDate() - 1))
    .toISOString()
    .substring(0, 10), // 預設昨天
  month: null,
  year: null,
});

const currentTitle = computed(() => {
  if (mode.value === "date" && filters.value.date)
    return `${filters.value.date} 的報表`;
  if (mode.value === "month" && filters.value.month)
    return `${filters.value.month} 的報表`;
  if (mode.value === "year" && filters.value.year)
    return `${filters.value.year} 年的報表`;
  return "報表分析";
});

const disableFuture = (date) => {
  return date > new Date();
};

async function loadReport() {
  loading.value = true;
  try {
    const params = {};
    if (mode.value === "date" && filters.value.date)
      params.date = filters.value.date;
    if (mode.value === "month" && filters.value.month)
      params.month = filters.value.month;
    if (mode.value === "year" && filters.value.year)
      params.year = filters.value.year;

    // 同時呼叫 2 個 API
    const [resReport, resTrend] = await Promise.all([
      fetchGroupOrdersReport(params),
      fetchRevenueTrend({
        mode: mode.value,
        base:
          mode.value === "date"
            ? filters.value.date
            : mode.value === "month"
              ? filters.value.month
              : filters.value.year,
      }),
    ]);

    // 判斷報表是否有資料
    if (
      !resReport ||
      !resReport.kpi ||
      !resReport.kpi.groupCount ||
      !Object.keys(resReport.periodDistribution || {}).length
    ) {
      report.value = null;
      trend.value = null;
      toast.info("尚無資料");
      return;
    }

    report.value = resReport;
    trend.value = resTrend;
  } finally {
    loading.value = false;
  }
}

function toggleSort(field) {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === "asc" ? "desc" : "asc";
  } else {
    sortBy.value = field;
    sortOrder.value = "asc";
  }
}

const sortedTables = computed(() => {
  if (!report.value?.topTables) return [];
  return [...report.value.topTables].sort((a, b) => {
    const v1 = a[sortBy.value];
    const v2 = b[sortBy.value];
    return sortOrder.value === "asc" ? v1 - v2 : v2 - v1;
  });
});

onMounted(loadReport);
</script>

<style scoped>
.card {
  border-radius: 0.75rem;
}

.card-body canvas {
  display: block;
  width: 100% !important;
  height: 300px !important;
  background-color: #2d2d2d;
  /* 預設灰色背景 */
}

/* 卡片樣式 */
.dark-card {
  background-color: #38475e;
  color: #f1f5f9;
  border-radius: 12px;
}

.dark-card .card-header {
  background-color: #0f172a;
  color: #e2e8f0;
  border-bottom: 1px solid #808996;
}
</style>
