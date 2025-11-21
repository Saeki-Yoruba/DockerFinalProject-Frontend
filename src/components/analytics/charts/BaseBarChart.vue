<template>
    <canvas ref="canvas"></canvas>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { Chart } from "chart.js/auto";
import ChartDataLabels from "chartjs-plugin-datalabels";

Chart.register(ChartDataLabels);

const props = defineProps({
    labels: { type: Array, required: true },
    data: { type: Array, required: true },
    yLabel: { type: String, default: "" },
});

const chart = ref(null);
const canvas = ref(null);

function renderChart() {
    if (chart.value) chart.value.destroy();
    chart.value = new Chart(canvas.value, {
        type: "bar",
        data: {
            labels: props.labels,
            datasets: [
                {
                    label: props.yLabel,
                    data: props.data,
                    backgroundColor: "#38bdf8",
                    barThickness: 30,
                    maxBarThickness: 40,
                },
            ],
        },
        options: {
            plugins: {
                legend: { labels: { color: "#e5e7eb" } },
                datalabels: { color: "#fff", anchor: "end", align: "end" },
            },
            scales: {
                x: { ticks: { color: "#e5e7eb" }, grid: { color: "rgba(51,65,85,0.3)" } },
                y: { ticks: { color: "#e5e7eb" }, grid: { color: "rgba(51,65,85,0.2)" }, beginAtZero: true },
            },
        },
    });
}

onMounted(renderChart);
onBeforeUnmount(() => chart.value?.destroy());
watch(() => [props.labels, props.data], renderChart);
</script>
