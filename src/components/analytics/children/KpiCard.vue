<template>
    <div class="card kpi-card shadow-sm h-100">
        <div class="card-body d-flex justify-content-between align-items-center">
            <!-- Icon -->
            <div class="kpi-icon" :class="color">
                <i :class="icon"></i>
            </div>

            <!-- Title & Value -->
            <div class="text-end">
                <h6 class="kpi-title mb-1">{{ title }}</h6>

                <h3 class="fw-bold mb-0 kpi-value">
                    {{ value }}
                    <small class="kpi-suffix">{{ suffix }}</small>
                </h3>
            </div>
        </div>
    </div>
</template>

<script setup>
defineProps({
    title: String,
    value: [String, Number],
    icon: { type: String, default: "fa fa-chart-bar" },
    suffix: { type: String, default: "" },
    color: { type: String, default: "text-primary" } // icon顏色+左框色
});
</script>

<style scoped>
.kpi-card {
    background-color: #2d3748;
    /* 比背景淺一階 */
    border-left: 5px solid var(--bs-primary);
    border-radius: 12px;
}

.kpi-icon {
    font-size: 2rem;
}

.kpi-title {
    color: #cbd5e1;
    /* 淺灰：標題 */
}

.kpi-value {
    color: #ffffff;
    /* 白色：主要數字 */
}

.kpi-suffix {
    color: #94a3b8;
    /* 次要文字：單位 */
    font-size: 0.9rem;
}
</style>
