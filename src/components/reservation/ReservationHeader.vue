<template>
    <header class="d-flex align-items-center justify-content-between mb-3 topbar flex-wrap gap-2">
        <h2 class="h5 mb-0">預約管理</h2>
        <div class="d-flex align-items-center gap-2">
            <!-- 日期 -->
            <input type="date" :value="dateStr" @input="$emit('update:dateStr', $event.target.value)"
                @change="$emit('search')" class="form-control form-control-sm bg-dark text-light border-secondary"
                style="width: 160px" />

            <!-- 關鍵字 -->
            <input type="search" :value="q" @input="$emit('update:q', $event.target.value)"
                @keyup.enter="$emit('search')" class="form-control form-control-sm bg-dark text-light border-secondary"
                placeholder="搜尋 姓名/電話" style="width: 220px" />

            <!-- 狀態篩選 -->
            <select :value="statusFilter" @change="$emit('update:statusFilter', $event.target.value)"
                class="form-select form-select-sm bg-dark text-light border-secondary" style="width: 140px">
                <option value="">全部狀態</option>
                <option v-for="s in allStatuses" :key="s" :value="s">
                    {{ labelOf(s) }}
                </option>
            </select>

            <!-- 按鈕 -->
            <button class="btn btn-primary btn-sm" @click="$emit('search')" :disabled="loading">
                重新整理
                <span v-if="loading" class="spinner-border spinner-border-sm ms-1"></span>
            </button>
            <button class="btn btn-success btn-sm" @click="$emit('create')">
                <i class="fa fa-plus me-1"></i> 新增預約
            </button>
        </div>
    </header>
</template>

<script setup>
defineProps({
    dateStr: String,
    q: String,
    statusFilter: String,
    allStatuses: Array,
    loading: Boolean,
    labelOf: Function
})
defineEmits([
    "update:dateStr",
    "update:q",
    "update:statusFilter",
    "search",
    "create"
])
</script>
