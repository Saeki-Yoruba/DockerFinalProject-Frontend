<template>
    <div class="card h-100 shadow-sm">
        <div class="card-body">

            <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="card-title">特殊公休日</h5>
                <button type="button" class="btn btn-sm btn-outline-light" @click="$emit('create')">
                    <i class="fa fa-plus me-1"></i> 新增公休日
                </button>
            </div>
            <hr>
            <!-- 加載狀態 -->
            <div v-if="loading" class="text-center py-3">
                <i class="fa fa-spinner fa-spin"></i> 載入中...
            </div>

            <!-- 空狀態 -->
            <div v-else-if="!holidays || holidays.length === 0"
                class="text-center py-4 bg-dark bg-opacity-25 rounded border border-secondary">
                <i class="fa fa-calendar-check text-white mb-2" style="font-size: 2rem;"></i>
                <p class="text-white mb-0">目前沒有設定特殊公休日</p>
            </div>

            <!-- 公休日表格 -->
            <div v-else class="table-responsive">
                <table class="table table-dark table-hover">
                    <thead>
                        <tr class="table-secondary">
                            <th scope="col"><i class="fa fa-calendar me-1"></i>日期</th>
                            <th scope="col"><i class="fa fa-comment me-1"></i>說明</th>
                            <th scope="col"><i class="fa fa-sync me-1"></i>重複類型</th>
                            <th scope="col" class="text-center"><i class="fa fa-cogs me-1"></i>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="holiday in holidays" :key="holiday.id">
                            <td class="fw-semibold text-warning">{{ holiday.holidayDate || '未知日期' }}</td>
                            <td class="text-white">
                                <span v-if="holiday.reason">{{ holiday.reason }}</span>
                                <span v-else class="text-muted small">無說明</span>
                            </td>
                            <td>
                                <span v-if="holiday.isRecurring" class="badge bg-primary">
                                    <i class="fa fa-repeat me-1"></i>每年重複
                                </span>
                                <span v-else class="badge bg-secondary">
                                    <i class="fa fa-calendar-day me-1"></i>單次公休
                                </span>
                            </td>
                            <td class="text-center">
                                <button type="button" class="btn btn-sm btn-outline-primary me-2"
                                    @click="$emit('edit', holiday)">
                                    <i class="fa fa-edit me-1"></i>編輯
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger"
                                    @click="$emit('delete', holiday.id)">
                                    <i class="fa fa-trash me-1"></i>刪除
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<script setup>
defineProps({
    holidays: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
})
defineEmits(["create", "edit", "delete"])
</script>
