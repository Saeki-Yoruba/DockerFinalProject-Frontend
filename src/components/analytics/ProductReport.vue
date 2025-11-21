<template>
    <div>
        <!-- 篩選區 -->
        <div class="row g-3 mb-3">
            <!-- 商品分類 -->
            <div class="col-md-3">
                <label class="form-label">分類</label>
                <select v-model="filters.category" @change="fetchReport" class="form-select dark-input">
                    <option value="">全部</option>
                    <option v-for="c in categories" :key="c.id" :value="c.categoryName">
                        {{ c.categoryName }}
                    </option>
                </select>
            </div>

            <!-- 排序依據 -->
            <div class="col-md-3">
                <label class="form-label">排序依據</label>
                <select v-model="filters.sortBy" @change="fetchReport" class="form-select dark-input">
                    <option value="totalRevenue">依營收</option>
                    <option value="totalQuantity">依銷售數量</option>
                </select>
            </div>

            <!-- 排序方式 -->
            <div class="col-md-2">
                <label class="form-label">排序方式</label>
                <select v-model="filters.sortOrder" @change="fetchReport" class="form-select dark-input">
                    <option value="DESC">由大到小</option>
                    <option value="ASC">由小到大</option>
                </select>
            </div>

            <!-- Top N -->
            <div class="col-md-2">
                <label class="form-label">前 N 名</label>
                <select v-model="filters.top" @change="fetchReport" class="form-select dark-input">
                    <option :value="5">5</option>
                    <option :value="10">10</option>
                    <option :value="20">20</option>
                    <option :value="50">50</option>
                    <option :value="0">全部</option>
                </select>
            </div>

            <!-- 查詢按鈕 -->
            <div class="col-md-2 d-flex align-items-end">
                <button @click="firstQuery" class="btn btn-primary w-100">查詢</button>
            </div>
        </div>

        <!-- Chart.js + DataTable -->
        <div v-if="showCharts" class="row">
            <div class="col-md-6 chart-container">
                <BaseBarChart :labels="barLabels" :data="barData" :y-label="yLabel" />
            </div>
            <div class="col-md-6 chart-container">
                <BaseDoughnutChart :labels="pieLabels" :data="pieData" />
            </div>

            <!-- DataTable -->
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
                            <th>商品名稱</th>
                            <th>分類</th>
                            <th>銷售數量</th>
                            <th>營收</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in tableData" :key="item.productId">
                            <td>{{ item.productName }}</td>
                            <td>{{ item.category }}</td>
                            <td>{{ item.totalQuantity }}</td>
                            <td>{{ item.totalRevenue }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { fetchProductReport } from "@/services/analyticsService";
import { exportCsv } from "@/utils/exportCsv";
import BaseBarChart from "./charts/BaseBarChart.vue";
import BaseDoughnutChart from "./charts/BaseDoughnutChart.vue";
import api from "@/plugins/axios";

const categories = ref([]);
const showCharts = ref(false);
const tableData = ref([]);

const filters = ref({
    category: "",
    minRevenue: null,
    maxRevenue: null,
    minQuantity: null,
    maxQuantity: null,
    sortBy: "totalRevenue", // 預設營收
    sortOrder: "DESC", // 預設大到小
    top: 10,
});

// === Chart 資料計算 ===
const yLabel = computed(() =>
    filters.value.sortBy === "totalRevenue" ? "營收 (元)" : "銷售數量"
);

const barLabels = computed(() => processBarData(tableData.value).map(d => d.productName));
const barData = computed(() =>
    filters.value.sortBy === "totalRevenue"
        ? processBarData(tableData.value).map(d => d.totalRevenue)
        : processBarData(tableData.value).map(d => d.totalQuantity)
);

const pieLabels = computed(() => {
    const processed = processPieData(tableData.value);
    return processed.map(d => d.productName);
});
const pieData = computed(() => {
    const processed = processPieData(tableData.value);
    return filters.value.sortBy === "totalRevenue"
        ? processed.map(d => d.totalRevenue)
        : processed.map(d => d.totalQuantity);
});

// === API ===
async function fetchCategories() {
    try {
        const res = await api.get("/admin/categories");
        categories.value = res.data.filter((c) => c.isActive);
    } catch (err) {
        console.error("載入分類失敗", err);
    }
}

async function fetchReport() {
    try {
        const data = await fetchProductReport(filters.value);
        tableData.value = data;
    } catch (err) {
        console.error("載入報表失敗", err);
    }
}

function firstQuery() {
    showCharts.value = true;
    fetchReport();
}

// === 資料處理 ===
function processBarData(data) {
    const topN = 10;
    if (data.length <= topN) return data;
    const topItems = data.slice(0, topN);
    const others = data.slice(topN);
    const sumOthers = others.reduce(
        (sum, d) =>
            sum + (filters.value.sortBy === "totalRevenue" ? d.totalRevenue : d.totalQuantity),
        0
    );
    topItems.push({
        productName: "其他",
        totalRevenue: filters.value.sortBy === "totalRevenue" ? sumOthers : 0,
        totalQuantity: filters.value.sortBy === "totalQuantity" ? sumOthers : 0,
    });
    return topItems;
}

function processPieData(data) {
    if (!Array.isArray(data)) return [];

    const topN = 10;
    if (data.length <= topN) {
        // 過濾掉數值全為 0 的項目，避免百分比計算錯
        return data.filter(d => d.totalRevenue > 0 || d.totalQuantity > 0);
    }

    const topItems = data.slice(0, topN);
    const others = data.slice(topN);

    const sumOthers = others.reduce(
        (sum, d) =>
            sum + (filters.value.sortBy === "totalRevenue" ? d.totalRevenue : d.totalQuantity),
        0
    );

    if (sumOthers > 0) {
        topItems.push({
            productName: "其他",
            totalRevenue: filters.value.sortBy === "totalRevenue" ? sumOthers : 0,
            totalQuantity: filters.value.sortBy === "totalQuantity" ? sumOthers : 0,
        });
    }

    return topItems;
}

// === 匯出 CSV ===
function exportProductReport() {
    const headers = ["商品名稱", "分類", "銷售數量", "營收"];
    const rows = tableData.value.map(item => [
        item.productName,
        item.category,
        item.totalQuantity,
        item.totalRevenue,
    ]);
    exportCsv("商品銷售報表.csv", rows, headers);
}

onMounted(() => {
    fetchCategories();
});
</script>

<style scoped>
.dark-input {
    background-color: #0f172a !important;
    color: #f9fafb;
    border: 1px solid #475569;
}

.dark-input:focus {
    background-color: #0f172a !important;
    color: #f9fafb;
    border-color: #38bdf8;
    box-shadow: 0 0 0 0.2rem rgba(56, 189, 248, 0.25);
}

.chart-container {
    height: 400px;
    min-height: 400px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.table-container {
    min-height: 300px;
}
</style>
