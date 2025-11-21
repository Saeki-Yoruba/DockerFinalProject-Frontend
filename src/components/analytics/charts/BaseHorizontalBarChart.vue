<template>
    <div class="chart-wrapper">
        <canvas ref="canvas"></canvas>
    </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { Chart } from "chart.js/auto";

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
        type: "bar",
        data: {
            labels: props.labels,
            datasets: [
                {
                    label: props.yLabel,
                    data: props.data,
                    backgroundColor: "#3b82f6",
                    hoverBackgroundColor: "#2563eb",
                    borderRadius: 6,
                    barThickness: 24,
                    maxBarThickness: 28
                }
            ]
        },
        options: {
            indexAxis: "y", // 水平長條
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
                    beginAtZero: true,
                    ticks: { color: "#e5e7eb" },
                    grid: { color: "rgba(51,65,85,0.3)" }
                },
                y: {
                    ticks: { color: "#e5e7eb" },
                    grid: { color: "rgba(51,65,85,0.2)" }
                }
            },
            layout: {
                padding: { top: 10, bottom: 10 }
            }
        }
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
