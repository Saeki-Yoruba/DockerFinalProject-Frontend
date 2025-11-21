<template>
    <div class="user-spending-report container-fluid py-4">

        <!-- 篩選區 -->
        <div class="card shadow-sm mb-4 dark-card">
            <div class="card-header">
                <i class="fa fa-filter me-2 text-primary"></i> 篩選條件
            </div>
            <div class="card-body">
                <div class="row gy-2 gx-3 align-items-end">
                    <!-- 關鍵字 -->
                    <div class="col-md-3">
                        <label class="form-label">關鍵字</label>
                        <input v-model="filters.keyword" type="text" class="form-control dark-input"
                            placeholder="暱稱或 Email" />
                    </div>

                    <!-- 最低消費金額 -->
                    <div class="col-md-2">
                        <label class="form-label">最低消費金額</label>
                        <input v-model.number="filters.minSpent" type="number" class="form-control dark-input"
                            placeholder="金額" />
                    </div>

                    <!-- 開始日期 -->
                    <div class="col-md-3">
                        <label class="form-label">開始日期</label>
                        <DatePicker v-model:value="filters.startDate" type="date" format="YYYY-MM-DD"
                            value-type="format" class="dark-input" :clearable="false" :disabled-date="disableStart"
                            placeholder="開始日期" />
                    </div>

                    <!-- 結束日期 -->
                    <div class="col-md-3">
                        <label class="form-label">結束日期</label>
                        <DatePicker v-model:value="filters.endDate" type="date" format="YYYY-MM-DD" value-type="format"
                            class="dark-input" :clearable="false" :disabled-date="disableEnd" placeholder="結束日期" />
                    </div>

                    <!-- 查詢按鈕 -->
                    <div class="col-md-1 d-flex">
                        <button class="btn btn-primary w-100 btn-search" @click="fetchAll">
                            <i class="fa fa-search me-2"></i> 查詢
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 中間：圖表區 -->
        <div class="row g-3 mb-4">
            <div class="col-md-6">
                <div class="card shadow-sm h-100 dark-card">
                    <div class="card-header"><i class="fa fa-chart-bar me-2"></i> Top 消費者</div>
                    <div class="card-body chart-container">
                        <canvas ref="barChart"></canvas>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card shadow-sm h-100 dark-card">
                    <div class="card-header"><i class="fa fa-chart-line me-2"></i> 消費趨勢</div>
                    <div class="card-body chart-container">
                        <canvas ref="lineChart"></canvas>
                    </div>
                </div>
            </div>
        </div>

        <!-- 下：DataTable -->
        <div class="col-md-12 mt-4 table-container">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h5>商品銷售明細</h5>
                <button @click="exportProductReport" class="btn btn-outline-primary btn-sm">
                    匯出 CSV
                </button>
            </div>
            <table class="table table-dark table-striped table-bordered align-middle">
                <thead>
                    <tr>
                        <th>暱稱</th>
                        <th>Email</th>
                        <th>總消費</th>
                        <th>訂單數</th>
                        <th>平均消費</th>
                        <th>最近下單</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="u in users" :key="u.userId">
                        <td>{{ u.nickname }}</td>
                        <td>{{ u.email }}</td>
                        <td>{{ u.totalSpent }}</td>
                        <td>{{ u.orderCount }}</td>
                        <td>{{ u.avgSpent }}</td>
                        <td>{{ formatDate(u.lastOrderDate) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { Chart } from "chart.js/auto";
import ChartDataLabels from "chartjs-plugin-datalabels";
import DatePicker from "vue-datepicker-next";
import "vue-datepicker-next/index.css";
import api from "@/plugins/axios";

Chart.register(ChartDataLabels);

const filters = ref({
    keyword: "",
    minSpent: null,
    startDate: null,
    endDate: null,
});

const users = ref([]);
const barChart = ref(null);
const lineChart = ref(null);

async function fetchAll() {
    await fetchUsers();
    await fetchTop();
    await fetchTrend();
}

// 取表格資料
async function fetchUsers() {
    const { data } = await api.get("/analytics/user-spending", { params: filters.value });
    users.value = data.content;
}

// 取 Top N 消費者
async function fetchTop() {
    const { data } = await api.get("/analytics/user-spending/top?limit=10");
    renderBarChart(data);
}

// 取趨勢資料
async function fetchTrend() {
    const { data } = await api.get("/analytics/user-spending/monthly");
    renderLineChart(data);
}

// 禁用未來日期
const disableFuture = (date) => {
    return date > new Date();
};

// 禁用比 endDate 晚的開始日期
const disableStart = (date) => {
    const end = filters.value.endDate;
    if (!end) return disableFuture(date);
    return date > new Date(end) || date > new Date();
};

// 禁用比 startDate 早的結束日期
const disableEnd = (date) => {
    const start = filters.value.startDate;
    if (!start) return disableFuture(date);
    return date < new Date(start) || date > new Date();
};

function renderBarChart(data) {
    if (barChart.value?._chart) barChart.value._chart.destroy();
    barChart.value._chart = new Chart(barChart.value, {
        type: "bar",
        data: {
            labels: data.map(u => u.nickname || u.email),
            datasets: [{
                label: "總消費金額",
                data: data.map(u => u.totalSpent),
                backgroundColor: "#38bdf8",
                barPercentage: 0.5,
                categoryPercentage: 0.5,
                maxBarThickness: 60
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: "#fff" },
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#fff" }
                }
            }
        }
    });
}

function renderLineChart(data) {
    if (lineChart.value?._chart) lineChart.value._chart.destroy();
    lineChart.value._chart = new Chart(lineChart.value, {
        type: "line",
        data: {
            labels: data.map(d => d.month),
            datasets: [{
                label: "月消費總額",
                data: data.map(d => d.totalSpent),
                borderColor: "#10b981",
                backgroundColor: "rgba(16,185,129,0.2)",
                tension: 0.3,
                pointBackgroundColor: "#10b981",
                pointBorderColor: "#0f172a",
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: "#f1f5f9" }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => `${context.raw.toLocaleString()} 元`
                    }
                },
                datalabels: {
                    display: (ctx) => ctx.dataIndex !== 0, // 跳過第一筆
                    align: "top",
                    color: "#10b981",
                    font: { weight: "bold" },
                    formatter: (val) => val.toLocaleString()
                }
            },
            scales: {
                x: {
                    ticks: { color: "#e5e7eb" },
                    grid: { color: "rgba(51,65,85,0.3)" }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#e5e7eb" },
                    grid: { color: "rgba(51,65,85,0.2)" }
                }
            }
        },
        plugins: [ChartDataLabels]
    });
}

function formatDate(val) {
    return val ? new Date(val).toLocaleDateString() : "-";
}

onMounted(fetchAll);
</script>

<style scoped>
.dark-card {
    background: #1e1e2f;
    color: #fff;
}

.chart-container {
    height: 300px;
    min-height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
}


.form-label {
    margin-bottom: 0.35rem;
    font-weight: 500;
    color: #cbd5e1;
}

.dark-input {
    height: 38px;
    padding: 0.375rem 0.75rem;
    /* Bootstrap 默認 padding */
    line-height: 1.5;
    border-radius: 0.375rem;
    background-color: #0f172a;
    border: 1px solid #475569;
    color: #f9fafb;
    font-size: 1rem;
}

/* DatePicker 外層容器 */
:deep(.mx-datepicker) {
    display: block !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    position: relative;
}

/* DatePicker 輸入框樣式，完全對齊 Bootstrap */
:deep(.mx-input) {
    height: 38px !important;
    padding: 0.375rem 0.75rem !important;
    line-height: 1.5 !important;
    font-size: 1rem !important;
    border-radius: 0.375rem !important;
    background-color: #0f172a !important;
    border: 1px solid #475569 !important;
    color: #f9fafb !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    width: 100% !important;
    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

/* 隱藏可能產生的額外包裝層 */
:deep(.mx-datepicker-wrapper) {
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
}

/* 確保沒有重複的輸入框 */
:deep(.mx-datepicker .mx-input-wrapper) {
    margin: 0 !important;
    padding: 0 !important;
}

/* DatePicker focus 狀態 */
:deep(.mx-input:focus) {
    border-color: #0d6efd !important;
    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25) !important;
    outline: 0 !important;
}

/* DatePicker 圖標樣式 */
:deep(.mx-icon-calendar),
:deep(.mx-icon-clear) {
    color: #6c757d !important;
    right: 0.75rem !important;
}

/* DatePicker 下拉面板 */
:deep(.mx-datepicker-popup) {
    background-color: #1e1e2f !important;
    border: 1px solid #475569 !important;
    border-radius: 0.375rem !important;
    box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
}

/* 確保所有表單元素垂直對齊 */
.col-md-3,
.col-md-2,
.col-md-1 {
    display: flex;
    flex-direction: column;
}

/* 統一表單控件的外邊距 */
.form-control,
:deep(.mx-datepicker) {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}
</style>
