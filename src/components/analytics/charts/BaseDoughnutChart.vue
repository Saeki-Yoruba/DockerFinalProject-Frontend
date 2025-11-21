<template>
    <div class="chart-wrapper">
        <canvas ref="canvas"></canvas>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { Chart } from "chart.js/auto";
import ChartDataLabels from "chartjs-plugin-datalabels";

Chart.register(ChartDataLabels);

const props = defineProps({
    labels: { type: Array, required: true },
    data: { type: Array, required: true },
});

const chart = ref(null);
const canvas = ref(null);

function renderChart() {
    if (!canvas.value) return;
    if (chart.value) {
        chart.value.destroy();
    }

    chart.value = new Chart(canvas.value, {
        type: "doughnut",
        data: {
            labels: props.labels,
            datasets: [
                {
                    data: props.data,
                    backgroundColor: [
                        "#60a5fa", // 淺藍
                        "#f87171", // 鮭紅
                        "#fbbf24", // 琥珀黃
                        "#34d399", // 翡翠綠
                        "#a78bfa", // 薰紫
                        "#fb923c", // 橘
                        "#2dd4bf", // 青綠
                        "#f472b6", // 粉紅
                        "#22d3ee", // 天藍
                        "#c084fc", // 淡紫
                        "#9ca3af"  // 灰 (其他/備用)
                    ],
                },
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "right",
                    labels: { color: "#e5e7eb" },
                },
                datalabels: {
                    color: "#fff",
                    formatter: (value, ctx) => {
                        const dataset = ctx.chart.data.datasets[0].data;
                        const total = dataset.reduce((a, b) => a + b, 0);
                        if (total === 0) return "";
                        const percentage = ((value / total) * 100).toFixed(1) + "%";
                        const label = ctx.chart.data.labels[ctx.dataIndex];
                        return `${label}\n${percentage}`;
                    },
                },
            },
        },
    });
}

onMounted(renderChart);
onBeforeUnmount(() => {
    if (chart.value) {
        chart.value.destroy();
    }
});

// 監聽 props 改變 → 更新圖表
watch(
    () => [props.labels, props.data],
    () => {
        renderChart();
    },
    { deep: true }
);
</script>

<style scoped>
.chart-wrapper {
    width: 100%;
    height: 400px;
    position: relative;
}
</style>
