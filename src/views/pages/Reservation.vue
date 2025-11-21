<template>
  <main class="container my-5">
    <h1 class="h3 mb-4 text-center">線上預約</h1>
    <div class="row justify-content-center">
      <div class="col-12 col-lg-9">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <form @submit.prevent="submitForm">
              <!-- 基本資料 -->
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label">日期</label>
                  <input
                    type="date"
                    class="form-control"
                    v-model="form.date"
                    :min="tomorrow"
                    :max="nextMonth"
                    required
                  />
                </div>
                <div class="col-md-4">
                  <label class="form-label">人數</label>
                  <input
                    type="number"
                    class="form-control"
                    v-model.number="form.people"
                    min="1"
                    max="20"
                    required
                  />
                </div>
                <div class="col-md-4">
                  <label class="form-label">姓名</label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="form.name"
                    placeholder="請輸入姓名"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">聯絡電話</label>
                  <input
                    type="tel"
                    class="form-control"
                    v-model="form.phone"
                    placeholder="09xxxxxxxx"
                    patern="\d+"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">電子郵件（選填）</label>
                  <input
                    type="email"
                    class="form-control"
                    v-model="form.email"
                    placeholder="example@mail.com"
                  />
                </div>
                <div class="col-12">
                  <label class="form-label">備註</label>
                  <textarea
                    class="form-control"
                    v-model="form.note"
                    rows="2"
                    placeholder="過敏、兒童座椅、生日…"
                  ></textarea>
                </div>
              </div>

              <!-- 時段選擇 -->
              <div class="mt-4">
                <div
                  class="d-flex justify-content-between align-items-center mb-2"
                >
                  <h2 class="h5 mb-0">選擇時段</h2>
                  <button
                    class="btn btn-sm"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#slotCollapse"
                    aria-expanded="true"
                  >
                    ▼
                  </button>
                </div>

                <div class="collapse show" id="slotCollapse">
                  <div class="mb-2 small text-muted">
                    <span class="badge bg-primary me-2">已選</span>
                    <span class="badge text-bg-light border me-2">可預約</span>
                    <span class="badge bg-secondary me-2">滿</span>
                  </div>

                  <div class="row row-cols-2 row-cols-sm-3 row-cols-md-4 g-2">
                    <div v-for="slot in allSlots" :key="slot" class="col">
                      <button
                        type="button"
                        class="btn w-100"
                        :class="[
                          form.time === slot
                            ? 'btn-primary'
                            : availableSlots.includes(slot)
                              ? 'btn-outline-primary'
                              : 'btn-secondary disabled',
                        ]"
                        :disabled="!availableSlots.includes(slot)"
                        @click="selectTime(slot)"
                      >
                        {{ slot }}
                      </button>
                    </div>
                  </div>

                  <div class="form-text mt-2">
                    已選時段：<strong>{{ form.time || "尚未選擇" }}</strong>
                  </div>
                </div>
              </div>

              <!-- 送出 -->
              <div class="mt-4 d-flex justify-content-between">
                <RouterLink to="/" class="btn btn-outline-secondary"
                  >取消</RouterLink
                >
                <button type="submit" class="btn btn-primary">送出預約</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";
import axios from "axios";
import api from "@/plugins/axios"

const router = useRouter();
const sessionStore = useSessionStore();

// 日期範圍
const today = new Date();
const tomorrowDate = new Date(
  today.getFullYear(),
  today.getMonth(),
  today.getDate() + 1
);
const nextMonthDate = new Date(
  today.getFullYear(),
  today.getMonth() + 1,
  today.getDate()
);
const formatDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const tomorrow = formatDate(tomorrowDate);
const nextMonth = formatDate(nextMonthDate);

// 表單
const form = ref({
  date: tomorrow,
  time: "",
  people: 2,
  name: "",
  phone: "",
  email: "",
  note: "",
});

// 所有時段
const allSlots = [
  "11:00-12:30",
  "11:30-13:00",
  "12:00-13:30",
  "12:30-14:00",
  "13:00-14:30",
  "13:30-15:00",
  "17:00-18:30",
  "17:30-19:00",
  "18:00-19:30",
  "18:30-20:00",
  "19:00-20:30",
  "19:30-21:00",
];

// 後端回傳的可用時段
const availableSlots = ref([]);

// 初始化：載入會員資訊
onMounted(() => {
  if (sessionStore.isLoggedIn && sessionStore.user) {
    form.value.name = sessionStore.user.nickname || "";
    form.value.email = sessionStore.user.email || "";
    // 如果後端有提供 phoneNumber，可以填入
    if (sessionStore.user.phoneNumber) {
      form.value.phone = sessionStore.user.phoneNumber;
    }
  }

  fetchAvailableSlots(form.value.date, form.value.people);
});

// 查詢可用時段
const fetchAvailableSlots = async (date, people) => {
  if (!date || !people) return;
  try {
    const res = await api.get("/reservations/available-time", {
      params: { reservationDate: date, people },
      headers: { "Cache-Control": "no-cache" },
    });
    availableSlots.value = res.data || [];
    // 清空不在可用時段的選擇
    if (!availableSlots.value.includes(form.value.time)) form.value.time = "";
  } catch (err) {
    console.error("查詢失敗", err);
    availableSlots.value = [];
    form.value.time = "";
  }
};

// 點選時段
const selectTime = (slot) => {
  if (availableSlots.value.includes(slot)) form.value.time = slot;
};

// 監聽日期和人數變化
watch(
  () => form.value.date,
  (newDate) => fetchAvailableSlots(newDate, form.value.people)
);
watch(
  () => form.value.people,
  (newPeople) => fetchAvailableSlots(form.value.date, newPeople)
);

// 初始化
onMounted(() => fetchAvailableSlots(form.value.date, form.value.people));

// 送出
const submitForm = async () => {
  if (!form.value.time) {
    await Swal.fire("請選擇時段", "", "warning");
    return;
  }

  try {
    await api.post("/reservations/create", {
      reservationDate: form.value.date,
      timeChoice: form.value.time,
      people: form.value.people,
      bookedName: form.value.name,
      phoneNumber: form.value.phone,
      email: form.value.email,
      note: form.value.note,
    });

    await Swal.fire({
      icon: "success",
      title: "訂位成功",
      html: `
                <div class="text-start small">
                    <div><strong>日期：</strong>${form.value.date}</div>
                    <div><strong>時段：</strong>${form.value.time}</div>
                    <div><strong>人數：</strong>${form.value.people} 位</div>
                    <div><strong>姓名：</strong>${form.value.name}</div>
                    <div><strong>電話：</strong>${form.value.phone}</div>
                </div>
            `,
      confirmButtonText: "回首頁",
    });

    router.push("/");
  } catch (err) {
    const msg = err.response?.data?.message || "預約失敗，請稍後再試";
    await Swal.fire("預約失敗", msg, "error");
  }
};
</script>

<style scoped>
@media (max-width: 575.98px) {
  .card-body {
    padding: 1.25rem 1rem;
  }
}
</style>
