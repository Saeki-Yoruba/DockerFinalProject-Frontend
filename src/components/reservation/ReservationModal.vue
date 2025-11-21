<script setup>
import { ref, watch, reactive } from "vue";
import axios from "axios";
import api from "@/plugins/axios"

const props = defineProps({
    open: { type: Boolean, default: false },
    mode: { type: String, default: "create" }, // create | edit
    initial: { type: Object, default: null },
    tableOptions: { type: Array, default: () => [] }
})
const emit = defineEmits(["update:open", "submit"])

// 使用 reactive 定義表單
const form = reactive({
    bookedName: "",
    phoneNumber: "",
    people: 1,
    reservationDate: "",      // yyyy-MM-dd
    timeChoice: "",      // 時段選擇，如 "11:00-12:30"
    note: "",
    email: ""
})

const err = ref("")

// 日期範圍計算
const today = new Date();
const tomorrowDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
const nextMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());

const formatDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
};

const tomorrow = formatDate(tomorrowDate);
const nextMonth = formatDate(nextMonthDate);


const availableSlots = ref([]);

const fetchAvailableSlots = async (date, people) => {
    if (!date || !people) {
        availableSlots.value = [];
        return;
    }
    try {
        const res = await api.get("/reservations/available-time", {
            params: { reservationDate: date, people },
            headers: { "Cache-Control": "no-cache" }
        });
        availableSlots.value = res.data || [];
        // 清空不在可用時段的選擇
        if (!availableSlots.value.includes(form.timeChoice)) {
            form.timeChoice = "";
        }
    } catch (error) {
        console.error("查詢失敗", error);
        availableSlots.value = [];
        form.timeChoice = "";
    }
};

// 監聽日期和人數變化
watch(() => [form.reservationDate, form.people], ([date, people]) => {
    fetchAvailableSlots(date, people);
});

// 當打開 modal 時載入資料
watch(
    () => props.open,
    open => {
        if (!open) return;
        err.value = "";
        const src = props.initial || {};
        form.bookedName = src.bookedName || src.name || "";
        form.phoneNumber = src.phoneNumber || src.phone || "";
        form.people = Number(src.people || 1);
        form.reservationDate = src.reservationDate || src.date || formatDate(tomorrowDate);
        form.timeChoice = src.timeChoice || src.time || "";
        form.note = src.note || "";
        form.email = src.email || "";
        if (form.reservationDate && form.people) {
        fetchAvailableSlots(form.reservationDate, form.people);
        }
    }
);

function close() {
    emit("update:open", false);
}

// 修正：函數名稱應該是 submit 而不是 submitForm
function submit() {
    err.value = "";
    
    if (!form.bookedName.trim()) {
        err.value = "請輸入姓名";
        return;
    }
    if (!form.reservationDate || !form.timeChoice) {
        err.value = "請填日期與時段";
        return;
    }

    // 確保日期格式正確
    const dateValue = form.reservationDate || "";
    if (!dateValue || dateValue.length !== 10) {
        err.value = "日期格式不正確";
        return;
    }

const payload = {
    bookedName: form.bookedName.trim(),     // ✅
    phoneNumber: form.phoneNumber.trim(),   // ✅
    people: Math.max(1, form.people),
    reservationDate: form.reservationDate,       // ✅
    timeChoice: form.timeChoice,            // ✅
    note: form.note.trim(),
    email: form.email.trim()                         // 如果你沒收 email，可以給空字串
};

    emit("submit", payload);
    close();
}
</script>

<template>
    <teleport to="body">
        <div v-if="open" class="modal fade show d-block" style="background:rgba(0,0,0,.5);">
            <div class="modal-dialog">
                <form class="modal-content bg-dark text-light" @submit.prevent="submit">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            {{ mode === "create" ? "新增預約" : "編輯預約" }}
                        </h5>
                        <button type="button" class="btn-close btn-close-white" @click="close"></button>
                    </div>

                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">姓名</label>
                            <input v-model.trim="form.bookedName" type="text" class="form-control" required />
                        </div>
                        <div class="mb-3">
                            <label class="form-label">電話</label>
                            <input v-model.trim="form.phoneNumber" type="tel" class="form-control" />
                        </div>
                        <div class="mb-3">
                            <label class="form-label">人數</label>
                            <input v-model.number="form.people" type="number" min="1" class="form-control" />
                        </div>
                        <div class="mb-3">
                            <label class="form-label">email</label>
                            <input v-model.trim="form.email" type="email"  class="form-control" />
                        </div>
                        <!-- 日期和時段選擇 -->
                        <div class="row g-2 mb-3">
                            <div class="col-6">
                                <label class="form-label">日期</label>
                                <input v-model="form.reservationDate" type="date" class="form-control" 
                                       :min="tomorrow" :max="nextMonth" required />
                            </div>
                            <div class="col-6">
                                <label class="form-label">時段</label>
                                <select v-model="form.timeChoice" class="form-select bg-dark text-light border-secondary" required>
                                    <option value="">請選擇時段</option>
                                    <option v-for="slot in availableSlots" :key="slot" :value="slot">
                                        {{ slot }}
                                    </option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="form-label">備註</label>
                            <input v-model.trim="form.note" type="text" class="form-control" />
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