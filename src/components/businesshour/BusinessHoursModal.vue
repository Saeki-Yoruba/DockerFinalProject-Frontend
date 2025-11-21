<template>
    <teleport to="body">
        <div v-if="open" class="modal fade show d-block" style="background:rgba(0,0,0,.5);">
            <div class="modal-dialog">
                <form class="modal-content bg-dark text-light" @submit.prevent="submit">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            {{ mode === "create" ? "新增營業時段" : "編輯" }}
                        </h5>
                        <button type="button" class="btn-close btn-close-white" @click="close"></button>
                    </div>

                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">選擇週幾</label>
                            <select v-model="form.dayOfWeek" class="form-select bg-dark text-light border-secondary"
                                required>
                                <option value="">請選擇週幾</option>
                                <option v-for="day in Weekday" :key="day" :value="day">
                                    {{ day }}
                                </option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">營業開始時間</label>
                            <select v-model="form.openTime" class="form-select bg-dark text-light border-secondary"
                                required>
                                <option value="">請選擇時段</option>
                                <option v-for="time in BeginTimeChoice" :key="time" :value="time">
                                    {{ time }}
                                </option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">營業結束時間</label>
                            <select v-model="form.closeTime" class="form-select bg-dark text-light border-secondary"
                                required>
                                <option value="">請選擇時段</option>
                                <option v-for="time in EndTimeChoice" :key="time" :value="time">
                                    {{ time }}
                                </option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">啟用狀態</label>
                            <select v-model="form.isActive" class="form-select bg-dark text-light border-secondary"
                                required>
                                <option value="">請選擇是否啟用此營業時段</option>
                                <option :value="true">啟用</option>
                                <option :value="false">關閉</option>
                            </select>
                        </div>
                        <div v-if="err" class="alert alert-warning small mt-3">{{ err }}</div>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline-light" @click="close">取消</button>
                        <button type="submit" class="btn btn-primary">
                            {{ mode === "create" ? "新增" : "儲存" }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </teleport>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";

const err = ref("");

const props = defineProps({
    open: { type: Boolean, default: false },
    mode: { type: String, default: "create" },
    initial: { type: Object, default: null },
    tableOptions: { type: Array, default: () => [] }
});

const emit = defineEmits(["update:open", "submit"]);

// 表單資料
const form = ref({
    dayOfWeek: "",
    openTime: "",
    closeTime: "",
    isActive: ""
});

// 星期映射
const Weekday = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
const dayMapNumToText = {
    0: "週日", 1: "週一", 2: "週二",
    3: "週三", 4: "週四", 5: "週五", 6: "週六"
};

// 開始時間選項
const BeginTimeChoice = [
    "11:00", "12:00", "13:00", "14:00", "15:00", "17:00", "18:00"
];

// 結束時間選項
const EndTimeChoice = [
    "12:00", "13:00", "14:00", "15:00", "16:00",
    "17:00", "18:00", "19:00", "20:00", "21:00"
];

function close() {
    emit("update:open", false);
}

function submit() {
    err.value = "";
    if (form.value.dayOfWeek === "") {
        err.value = "請選擇週幾"; return;
    }
    if (!form.value.openTime) {
        err.value = "請選擇營業開始時間"; return;
    }
    if (!form.value.closeTime) {
        err.value = "請選擇營業結束時間"; return;
    }
    if (form.value.isActive === "") {
        err.value = "請選擇是否啟用"; return;
    }

    const dayMap = {
        "週日": 0, "週一": 1, "週二": 2,
        "週三": 3, "週四": 4, "週五": 5, "週六": 6
    };

    const payload = {
        dayOfWeek: dayMap[form.value.dayOfWeek],
        openTime: form.value.openTime,
        closeTime: form.value.closeTime,
        isActive: form.value.isActive
    };

    emit("submit", payload);
    close();
}

// 將 initial 填入表單
function fillForm(initial) {
    if (!initial) return;

    if (initial.dayOfWeek !== undefined) {
        form.value.dayOfWeek = dayMapNumToText[initial.dayOfWeek] || "";
    } else if (initial.dayName) {
        form.value.dayOfWeek = initial.dayName;
    }

    const normalizeTime = (val) => {
        if (!val) return "";
        if (val.includes("T")) return val.split("T")[1].substring(0, 5);
        return val.substring(0, 5);
    };

    form.value.openTime = normalizeTime(initial.openTime);
    form.value.closeTime = normalizeTime(initial.closeTime);

    form.value.isActive =
        initial.isActive === true ||
        initial.isActive === 1 ||
        initial.isActive === "true";
}

// 監聽 props
watch(
    [() => props.open, () => props.initial],
    ([open, initial]) => {
        if (!open) return;

        if (props.mode === "edit" && initial) {
            fillForm(initial);
        } else {
            form.value.dayOfWeek = "";
            form.value.openTime = "";
            form.value.closeTime = "";
            form.value.isActive = "";
        }
    },
    { immediate: true, deep: true }
);

onMounted(() => {
    if (props.mode === "edit" && props.initial) {
        fillForm(props.initial);
    }
});
</script>
