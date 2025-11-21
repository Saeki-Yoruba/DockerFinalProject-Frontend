<template>
    <div v-if="loading" class="text-center py-4">
        <span class="spinner-border" role="status" aria-hidden="true"></span>
        <span class="visually-hidden">載入中…</span>
    </div>
    <div v-else class="table-responsive">
        <table class="table table-dark align-middle product-table">
            <thead>
                <tr>
                    <th style="width: 120px">時間</th>
                    <th>顧客</th>
                    <th style="width: 80px">人數</th>
                    <th style="width: 90px">桌位</th>
                    <th style="width: 120px">預約狀態</th>
                    <th style="width: 120px">報到狀態</th>
                    <th>備註</th>
                    <th style="width: 340px" class="text-center">操作</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="r in data" :key="r.id">
                    <td class="small">
                        <div>{{ r.timeChoice }}</div>
                        <div class="text-secondary">{{ r.reservationDate }}</div>
                    </td>
                    <td>
                        <div class="fw-semibold">{{ r.bookedName }}</div>
                        <div class="small">{{ r.phoneNumber }}</div>
                    </td>
                    <td>{{ r.people }}</td>
                    <td>{{ r.restaurantTable?.tableId ?? "—" }}</td>
                    <td><span class="badge" :class="badgeClass(r.status)">{{ labelOf(r.status) }}</span></td>
                    <td><span class="badge" :class="r.checkinStatus ? 'bg-success' : 'bg-danger'">{{ r.checkinStatus ?
                            'true' : 'false' }}</span></td>
                    <td class="small">{{ r.note }}</td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm me-2">
                            <button class="btn btn-outline-info" @click="$emit('edit', r)">編輯</button>
                        </div>
                        <div class="btn-group btn-group-sm me-2">
                            <button class="btn btn-success" :disabled="r.checkinStatus" @click="$emit('checkin', r)"> {{
                                r.checkinStatus ? "已報到" : "報到/入座" }}</button>
                        </div>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-danger" @click="$emit('delete', r.id)">刪除</button>
                        </div>
                    </td>
                </tr>
                <tr v-if="!data.length">
                    <td colspan="8" class="text-center py-4">此日期沒有符合條件的預約</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup>
defineProps({
    data: { type: Array, default: () => [] },
    loading: Boolean,
    labelOf: Function,
    badgeClass: Function
})
defineEmits(["edit", "delete", "checkin"])
</script>
