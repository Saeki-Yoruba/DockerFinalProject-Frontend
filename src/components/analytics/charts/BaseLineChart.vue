<template>
    <div class="chart-wrapper">
        <canvas ref="canvas"></canvas>
    </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { Chart } from "chart.js/auto";
import ChartDataLabels from "chartjs-plugin-datalabels";

const props = defineProps({
    labels: { type: Array, default: () => [] },
    data: { type: Array, default: () => [] },
    yLabel: { type: String, default: "" }
});

const chart = ref(null);
const canvas = ref(null);

function renderChart() {
    if (chart.value) {
        chart.value.destroy();
    }

    if (!props.labels.length || !props.data.length) {
        return; // 沒資料就不畫
    }

    chart.value = new Chart(canvas.value, {
        type: "line",
        data: {
            labels: props.labels,
            datasets: [
                {
                    label: props.yLabel,
                    data: props.data,
                    borderColor: "#facc15",
                    backgroundColor: "rgba(250,204,21,0.2)",
                    tension: 0.3,
                    pointBackgroundColor: "#facc15",
                    pointBorderColor: "#0f172a",
                    borderWidth: 2,
                    datalabels: {
                        display: (ctx) => ctx.dataIndex !== 0,
                        align: "top",
                        color: "#facc15",
                        font: { weight: "bold" },
                        formatter: (val) => val.toLocaleString()
                    }
                }
            ]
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

onMounted(renderChart);
onBeforeUnmount(() => chart.value?.destroy());
watch(() => [props.labels, props.data], renderChart, { deep: true });
</script>


<style scoped>
.chart-wrapper {
    width: 100%;
    height: 400px;
    position: relative;
}
</style>
