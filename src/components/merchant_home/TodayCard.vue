<template>
    <div class="card bg-panel h-100">
        <div class="card-header bg-transparent border-0 d-flex align-items-center justify-content-between">
            <div class="fw-semibold">今日</div>
        </div>
        <div class="card-body">
            <div class="today-card d-flex align-items-center gap-3">
                <div class="day-number">{{ day }}</div>
                <div class="date-meta">
                    <div class="month-year">{{ year }} 年 {{ month }}</div>
                    <div class="weekday badge rounded-pill">{{ weekday }}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
const now = new Date();
const year = now.getFullYear();
const month = now.toLocaleDateString("zh-TW", { month: "long" });
const day = now.getDate();
const weekday = now.toLocaleDateString("zh-TW", { weekday: "long" });
</script>

<style scoped>
.bg-panel {
    background: #111827;
    border: 1px solid #1f2937;
}

.fw-semibold {
    color: #5e89e0;
}

.today-card {
    padding: 0.75rem 1rem;
    background: #0b1220;
    border: 1px solid #1f2937;
    border-radius: 12px;
}

.day-number {
    font-size: 56px;
    line-height: 1;
    font-weight: 800;
    color: #e5e7eb;
    min-width: 64px;
    text-align: center;
}

.date-meta .month-year {
    color: #cbd5e1;
    font-weight: 600;
    margin-bottom: 0.25rem;
}

.date-meta .weekday {
    background: #1f2937;
    color: #93c5fd;
    border: 1px solid #334155;
    padding: 0.35rem 0.6rem;
    font-weight: 500;
}
</style>
