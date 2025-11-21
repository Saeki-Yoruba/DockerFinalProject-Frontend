<template>
  <div class="h-100 chart-wrapper">
    <canvas ref="canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import { Chart } from "chart.js/auto";
import ChartDataLabels from "chartjs-plugin-datalabels";
Chart.register(ChartDataLabels);

const props = defineProps({
  dist: { type: Object, required: true },
});

const canvas = ref(null);
let chartInstance = null;

function renderChart() {
  if (!canvas.value) return;
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const fixedLabels = ["午餐", "晚餐", "其他"];
  const fixedColors = {
    午餐: "#38bdf8",
    晚餐: "#4ade80",
    其他: "#facc15",
  };

  const data = fixedLabels.map((label) => props.dist[label] || 0);
  const colors = fixedLabels.map((label) => fixedColors[label]);
  const total = data.reduce((a, b) => a + b, 0);

  chartInstance = new Chart(canvas.value, {
    type: "pie",
    data: {
      labels: fixedLabels,
      datasets: [
        {
          data,
          backgroundColor: colors,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#fff" },
          onClick: null,
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const label = context.label || "";
              const value = context.raw || 0;
              const percent = total ? ((value / total) * 100).toFixed(1) : 0;
              return `${label}: ${value} (${percent}%)`;
            },
          },
        },
        datalabels: {
          color: "#fff",
          font: {
            weight: "bold",
            size: 12,
          },
          formatter: (value, context) => {
            if (!value) return "";
            const label = context.chart.data.labels[context.dataIndex];
            const percent = total ? ((value / total) * 100).toFixed(0) : 0;
            return `${label}\n${value} (${percent}%)`;
          },
        },
      },
    },
  });
}

onMounted(async () => {
  await nextTick();
  renderChart();
});

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy();
  }
});

watch(
  () => props.dist,
  () => {
    renderChart();
  },
  { deep: true }
);
</script>

<style scoped>
.chart-wrapper {
  height: 250px; /* ✅ 跟 RevenueTrendChart 一樣高度 */
}
canvas {
  width: 100% !important;
  height: 300px !important;
  border-radius: 8px;
}
</style>
