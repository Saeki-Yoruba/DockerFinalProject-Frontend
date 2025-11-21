<template>
    <div class="filter-form">
        <!-- 模式切換 -->
        <div class="btn-group mb-3">
            <button v-for="opt in modes" :key="opt.value" class="btn"
                :class="mode === opt.value ? 'btn-primary' : 'btn-outline-primary'" @click="updateMode(opt.value)">
                {{ opt.label }}
            </button>
        </div>

        <!-- 表單 -->
        <div class="row g-3 align-items-end">
            <!-- 單日 -->
            <template v-if="mode === 'day'">
                <div class="col-md-4">
                    <label class="form-label">日期</label>
                    <DatePicker v-model:value="localFilters.date" type="date" format="YYYY-MM-DD" value-type="format"
                        class="dark-input w-100" :clearable="false" :disabled-date="disableFuture" placeholder="選擇日期" />
                </div>
                <div class="col-md-2" style="margin-bottom: 6px;">
                    <button @click="$emit('search')" class="btn btn-primary w-100 btn-search">
                        查詢
                    </button>
                </div>
            </template>

            <!-- 區間 -->
            <template v-if="mode === 'range'">
                <div class="col-md-4">
                    <label class="form-label">開始日期</label>
                    <DatePicker v-model:value="localFilters.startDate" type="date" format="YYYY-MM-DD"
                        value-type="format" class="dark-input w-100" :clearable="false" :disabled-date="disableStart"
                        placeholder="開始日期" />
                </div>
                <div class="col-md-4">
                    <label class="form-label">結束日期</label>
                    <DatePicker v-model:value="localFilters.endDate" type="date" format="YYYY-MM-DD" value-type="format"
                        class="dark-input w-100" :clearable="false" :disabled-date="disableEnd" placeholder="結束日期" />
                </div>
                <div class="col-md-2" style="margin-bottom: 6px;">
                    <button @click="$emit('search')" class="btn btn-primary w-100 btn-search">
                        查詢
                    </button>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from "vue";
import DatePicker from "vue-datepicker-next";
import "vue-datepicker-next/index.css";

const props = defineProps({
    mode: String,
    filters: Object,
});
const emit = defineEmits(["update:filters", "update:mode", "search"]);

const modes = [
    { value: "day", label: "單日" },
    { value: "range", label: "區間" },
];

// 本地狀態
const localFilters = ref({
    date: props.filters?.date || "",
    startDate: props.filters?.startDate || "",
    endDate: props.filters?.endDate || ""
});

// 禁用未來日期
const disableFuture = (date) => {
    return date > new Date();
};

// 禁用比 endDate 晚的開始日期
const disableStart = (date) => {
    const end = localFilters.value.endDate;
    if (!end) return disableFuture(date);
    return date > new Date(end) || date > new Date();
};

// 禁用比 startDate 早的結束日期
const disableEnd = (date) => {
    const start = localFilters.value.startDate;
    if (!start) return disableFuture(date);
    return date < new Date(start) || date > new Date();
};

// === 同步 props → 本地 ===
watch(
    () => props.filters,
    (newVal) => {
        localFilters.value = { ...newVal };
    },
    { deep: true, immediate: true }
);

// === 模式切換 ===
function updateMode(newMode) {
    if (props.mode === newMode) return;

    emit("update:mode", newMode);
}

// === 單日 ===
watch(
    () => localFilters.value.date,
    (val) => {
        if (props.mode === "day" && props.filters.date !== val) {
            emit("update:filters", { ...localFilters.value, date: val });
        }
    }
);

// === 區間 ===
watch(
    () => [localFilters.value.startDate, localFilters.value.endDate],
    ([start, end]) => {
        if (props.mode === "range") {
            const changed =
                props.filters.startDate !== start || props.filters.endDate !== end;
            if (changed) {
                emit("update:filters", {
                    ...localFilters.value,
                    startDate: start || "",
                    endDate: end || "",
                });
            }
        }
    }
);
</script>

<style scoped>
.filter-form {
    padding: 0.5rem 0;
    /* 整體更緊湊 */
}

.filter-form .form-label {
    margin-bottom: 0.25rem;
    padding-left: 2px;
}

.btn-search {
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>