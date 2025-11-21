<template>
  <div class="revenue-trend-chart">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick, computed } from "vue";
import { Chart } from "chart.js/auto";

const props = defineProps({
  trend: { type: Object, required: true }, // { labels: [], values: [] }
  mode: { type: String, default: "date" }, // date / month / year
});

const chartCanvas = ref(null);
let chartInstance = null;

const titleRange = computed(() => {
  if (props.mode === "date") return "7 天";
  if (props.mode === "month") return "6 個月";
  if (props.mode === "year") return "5 年";
  return "";
});

function renderChart() {
  if (!props.trend?.labels?.length) return;

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  chartInstance = new Chart(chartCanvas.value, {
    type: "line",
    data: {
      labels: props.trend.labels,
      datasets: [
        {
          label: "營收",
          data: props.trend.values,
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59, 130, 246, 0.2)",
          tension: 0,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: "#3b82f6",
          pointHoverRadius: 6,
          pointHoverBackgroundColor: "#60a5fa",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { mode: "index", intersect: false },
        datalabels: {
          color: "#fff",
          anchor: "end",
          align: "top",
          font: {
            weight: "bold",
            size: 12,
          },
          formatter: (value, context) => {
            if (context.dataIndex === 0) return "";
            return value.toLocaleString();
          },
        },
      },
      scales: {
        x: {
          ticks: { color: "#e2e8f0" },
          grid: { color: "#475569" },
        },
        y: {
          ticks: { color: "#e2e8f0" },
          grid: { color: "#475569" },
          beginAtZero: true,
        },
      },
    },
  });
}

onMounted(() => nextTick(renderChart));
watch(() => [props.trend, props.mode], renderChart, { deep: true });
</script>

<style scoped>
.revenue-trend-chart {
  height: 300px;
}
.revenue-trend-chart canvas {
  display: block;
  width: 100% !important;
  height: 300px !important;
  background-color: #2d2d2d00;
  border-radius: 0.5rem;
}
</style>
