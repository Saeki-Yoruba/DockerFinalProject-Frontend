<template>
    <div class="card h-100 shadow-sm">
        <div class="card-body">
            <div class="d-flex justify-content-between align-items-center">
                <h5 class="card-title">營業時間</h5>
                <button type="button" class="btn btn-sm btn-outline-light" @click="$emit('create')">
                    <i class="fa fa-plus me-1"></i> 新增營業時段
                </button>
            </div>
            <hr>

            <div class="business-hours-container">
                <!-- 加載狀態 -->
                <div v-if="loading" class="text-center py-3">
                    <i class="fa fa-spinner fa-spin"></i> 載入中...
                </div>

                <!-- 空狀態提示 -->
                <div v-else-if="!hours || hours.length === 0"
                    class="text-center py-4 bg-dark bg-opacity-25 rounded border border-secondary">
                    <i class="fa fa-clock text-white mb-2" style="font-size: 2rem;"></i>
                    <p class="text-white mb-0">尚未設定營業時間</p>
                </div>

                <!-- 營業時間表格 -->
                <div v-else class="table-responsive">
                    <table class="table table-dark table-hover align-middle">
                        <thead>
                            <tr class="table-secondary">
                                <th style="width: 150px;">星期</th>
                                <th><i class="fa fa-clock me-1"></i>時間區間</th>
                                <th style="width: 250px;" class="text-center"><i class="fa fa-cogs me-1"></i>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="bh in hours" :key="bh.id">
                                <td>
                                    <span class="badge bg-secondary">{{ bh.dayName || '未知' }}</span>
                                </td>
                                <td class="fs-5">
                                    {{ bh.openTime || '--' }} ~ {{ bh.closeTime || '--' }}
                                </td>
                                <td class="text-center">
                                    <span class="badge bg-primary me-2" role="button"
                                        @click="$emit('edit', bh)">編輯</span>
                                    <span class="badge text-bg-warning me-2" role="button"
                                        @click="$emit('delete', bh.id)">刪除</span>
                                    <span v-if="bh.isActive" class="badge bg-success">
                                        <i class="fa fa-check-circle me-1"></i> 營業中
                                    </span>
                                    <span v-else class="badge bg-danger">
                                        <i class="fa fa-times-circle me-1"></i> 已停用
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    </div>
</template>

<script setup>
defineProps({
    hours: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
})
defineEmits(["create", "edit", "delete"])
</script>
