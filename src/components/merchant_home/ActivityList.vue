<template>
    <div class="card bg-panel h-100">
        <div class="card-header bg-transparent border-0 d-flex align-items-center justify-content-between">
            <div class="fw-semibold">最新活動</div>
        </div>
        <ul class="list-group list-group-flush activity-list">
            <li class="list-group-item bg-transparent text-light d-flex justify-content-between">
                <span><i class="fa fa-tags me-2 text-secondary"></i>優惠：滿 500 送小菜</span>
            </li>
            <li class="list-group-item bg-transparent text-light d-flex justify-content-between">
                <span><i class="fa fa-birthday-cake me-2 text-secondary"></i>當月壽星享免費甜點</span>
            </li>
            <li class="list-group-item bg-transparent text-light d-flex justify-content-between">
                <span><i class="fa fa-star me-2 text-secondary"></i>Google 評論 5 星送飲料</span>
            </li>
        </ul>
    </div>
</template>

<style scoped>
.bg-panel {
    background: #111827;
    border: 1px solid #1f2937;
}

.activity-list .list-group-item {
    border-color: #1f2937;
}

.fw-semibold {
    color: #5e89e0;
}
</style>
