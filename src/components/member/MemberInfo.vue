<template>
  <div class="card shadow-sm">
    <div class="card-body">
      <!-- 標題 -->
      <h2 class="h5 mb-4">會員資料</h2>

      <!-- 表單 -->
      <form id="memberForm" @submit.prevent="save">
        <div class="row g-4">
          <!-- 左側：基本資料 -->
          <div class="col-md-8">
            <div class="row g-3">
              <!-- 手機 + Email (readonly) -->
              <div class="col-md-6">
                <label class="form-label"
                  >手機<small class="text-danger ms-2">不可修改</small></label
                >
                <input
                  type="tel"
                  class="form-control bg-light text-secondary"
                  v-model="form.phone"
                  readonly
                />
              </div>
              <div class="col-md-6">
                <label class="form-label"
                  >Email<small class="text-danger ms-2">不可修改</small></label
                >
                <input
                  type="email"
                  class="form-control bg-light text-secondary"
                  v-model="form.email"
                  readonly
                />
              </div>

              <!-- 暱稱 + 載具 -->
              <div class="col-md-6">
                <label class="form-label">暱稱</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="form.name"
                  required
                  placeholder="輸入暱稱"
                />
              </div>
              <div class="col-md-6">
                <label class="form-label">載具設定</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="form.carrier"
                  placeholder="/ABC1234"
                />
              </div>

              <!-- 新密碼 + 確認密碼 -->
              <div class="col-md-6">
                <label class="form-label">新密碼</label>
                <input
                  type="password"
                  class="form-control"
                  v-model="form.password"
                  placeholder="輸入新密碼 (6~20字元)"
                />
              </div>
              <div class="col-md-6">
                <label class="form-label">確認新密碼</label>
                <input
                  type="password"
                  class="form-control"
                  v-model="form.passwordConfirm"
                  placeholder="再次輸入新密碼"
                />
              </div>

              <!-- 生日 + 提示 (同一行，RWD 自動換行) -->
              <div class="col-12">
                <label class="form-label d-block">
                  生日
                  <small v-if="formLocked.birthdate" class="text-danger ms-2"
                    >設定後不可修改</small
                  >
                </label>

                <div class="d-flex flex-wrap align-items-center">
                  <!-- 日期輸入框 -->
                  <DatePicker
                    v-model:value="form.birthdate"
                    type="date"
                    format="YYYY-MM-DD"
                    value-type="format"
                    :default-value="startDate"
                    :disabled="formLocked.birthdate"
                    placeholder="選擇生日"
                    :input-class="[
                      'form-control',
                      { 'bg-light text-secondary': formLocked.birthdate },
                    ]"
                    popup-class="custom-calendar"
                    class="me-2 flex-grow-1"
                  />

                  <!-- 提示文字 -->
                  <small class="text-success mt-2 mt-sm-0">
                    🎁 綁定生日即送 50 點點數優惠
                  </small>
                </div>
              </div>
            </div>
          </div>

          <!-- 右側：頭像 -->
          <div class="col-md-4 d-flex flex-column align-items-center">
            <div class="avatar-uploader mb-2">
              <AvatarUploader
                v-model="form.avatar"
                :size="160"
                placeholder="/images/default.png"
              />
            </div>
            <small class="text-muted">點選圖片即可更換頭像</small>
          </div>
        </div>

        <!-- 儲存按鈕 -->
        <div class="mt-4 text-end">
          <button type="submit" class="btn btn-primary">
            <i class="fa fa-save me-1"></i> 儲存變更
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import api from "@/plugins/axios";
import DatePicker from "vue-datepicker-next";
import "vue-datepicker-next/index.css";
import AvatarUploader from "../util/AvatarUploader.vue";

const form = reactive({
  password: "",
  passwordConfirm: "",
  name: "",
  email: "",
  phone: "",
  birthdate: "",
  carrier: "",
  avatar: "",
});

const formLocked = ref({
  birthdate: false,
});

// 取得會員資料
async function fetchCurrentUser() {
  try {
    const res = await api.get("/users/me");
    const user = res.data;

    form.name = user.nickname || "";
    form.email = user.email || "";
    form.phone = user.phoneNumber || "";
    form.birthdate = user.birthdate || "";
    form.carrier = user.invoiceCarrier || "";
    form.avatar = user.avatar || "/images/default.png";

    // 如果有生日 → 鎖定
    formLocked.value.birthdate = !!form.birthdate;
  } catch (err) {
    console.error("載入會員資料失敗", err);
    Swal.fire("錯誤", "無法載入會員資料", "error");
  }
}

// 更新會員資料
async function save() {
  if (form.password || form.passwordConfirm) {
    if (form.password.length < 6 || form.password.length > 20) {
      Swal.fire("錯誤", "密碼長度必須為 6~20 字元", "error");
      return;
    }
    if (form.password !== form.passwordConfirm) {
      Swal.fire("錯誤", "兩次輸入的密碼不一致", "error");
      return;
    }
  }

  try {
    const firstSetBirthday = !formLocked.value.birthdate && !!form.birthdate;

    await api.put("/users/me", {
      password: form.password || null,
      nickname: form.name || null,
      avatar: form.avatar || null,
      invoiceCarrier: form.carrier || null,
      birthdate: form.birthdate || null,
    });

    if (form.birthdate) formLocked.value.birthdate = true;

    if (firstSetBirthday) {
      Swal.fire({
        icon: "success",
        title: "生日設定完成 🎂",
        text: "恭喜獲得 50 點回饋！",
        showConfirmButton: false,
        timer: 2000,
      });
    } else {
      Swal.fire("成功", "會員資料已更新", "success");
    }

    form.password = "";
    form.passwordConfirm = "";
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "更新失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  }
}

const startDate = new Date(2000, 0, 1);

onMounted(fetchCurrentUser);
</script>

<style scoped>
.card {
  padding: 10px;
}

.form-label {
  font-weight: 500;
}

.text-danger {
  font-size: 0.8rem;
}

.text-success {
  font-size: 0.9rem;
  font-weight: 500;
}

input[readonly],
.bg-light.text-secondary {
  background-color: #f8f9fa !important;
  color: #6c757d !important;
  cursor: not-allowed;
}
</style>
