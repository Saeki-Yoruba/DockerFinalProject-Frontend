<template>
  <div class="card shadow-sm position-relative">
    <!-- Overlay -->
    <div
      v-if="loading"
      class="overlay d-flex justify-content-center align-items-center"
    >
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div class="card-body">
      <h2 class="h5 mb-3">建立帳號</h2>

      <form @submit.prevent="submitRegister">
        <!-- Email -->
        <div class="mb-3">
          <label class="form-label required">Email</label>
          <input
            v-model="form.email"
            type="email"
            class="form-control"
            required
            placeholder="example@mail.com"
          />
        </div>

        <!-- Phone -->
        <div class="mb-3">
          <label class="form-label required">手機</label>
          <input
            v-model="form.phone"
            type="tel"
            class="form-control"
            pattern="09\d{8}"
            required
            placeholder="09xxxxxxxx"
          />
        </div>

        <!-- Password -->
        <div class="row">
          <div class="col-md-6 mb-3">
            <label class="form-label required">密碼</label>
            <div class="input-group">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                class="form-control"
                minlength="6"
                maxlength="20"
                required
                placeholder="6~20字元"
              />
              <span
                class="input-group-text"
                style="cursor: pointer"
                @click="showPassword = !showPassword"
              >
                <i :class="showPassword ? 'fa fa-eye-slash' : 'fa fa-eye'"></i>
              </span>
            </div>

            <!-- 密碼強度提示 -->
            <div v-if="form.password" class="mt-2">
              <div class="d-flex align-items-center gap-2">
                <div
                  class="progress flex-grow-1"
                  style="height: 6px; border-radius: 4px"
                >
                  <div
                    class="progress-bar"
                    role="progressbar"
                    :class="progressColor"
                    :style="{ width: progressWidth }"
                  ></div>
                </div>
                <small class="fw-bold password-hint mb-0">
                  密碼強度：{{ passwordStrength.label }}
                </small>
              </div>
            </div>
          </div>

          <div class="col-md-6 mb-3">
            <label class="form-label required">確認密碼</label>
            <div class="input-group">
              <input
                v-model="form.passwordConfirm"
                :type="showPasswordConfirm ? 'text' : 'password'"
                class="form-control"
                minlength="6"
                maxlength="20"
                required
                placeholder="再次輸入密碼"
              />
              <span
                class="input-group-text"
                style="cursor: pointer"
                @click="showPasswordConfirm = !showPasswordConfirm"
              >
                <i
                  :class="showPasswordConfirm ? 'fa fa-eye-slash' : 'fa fa-eye'"
                ></i>
              </span>
            </div>
          </div>
        </div>

        <!-- Submit -->
        <div class="text-end">
          <button type="submit" class="btn btn-primary" :disabled="loading">
            <i class="fa fa-user-plus me-1"></i> 註冊
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from "vue";
import api from "@/plugins/axios";
import zxcvbn from "zxcvbn";

const showPassword = ref(false);
const showPasswordConfirm = ref(false);
const emit = defineEmits(["success"]);

const form = reactive({
  email: "",
  phone: "",
  password: "",
  passwordConfirm: "",
});

const loading = ref(false);

// 密碼強度檢查 (使用 zxcvbn)
const passwordStrength = computed(() => {
  const pwd = form.password;
  if (!pwd) return { score: -1, label: "", feedback: {} };

  if (pwd.length < 6) {
    return {
      score: -1,
      label: "太短",
      feedback: { warning: "至少輸入 6 位數" },
    };
  }

  const result = zxcvbn(pwd);

  const labels = ["極弱", "弱", "普通", "強", "非常強"];
  return {
    score: result.score, // 0~4
    label: labels[result.score],
    feedback: result.feedback, // { warning, suggestions }
  };
});

// 進度條顏色 & 寬度
const progressWidth = computed(() => {
  if (passwordStrength.value.score < 0) return "10%";
  return `${(passwordStrength.value.score + 1) * 20}%`;
});

const progressColor = computed(() => {
  const score = passwordStrength.value.score;
  if (score <= 1) return "bg-danger";
  if (score === 2) return "bg-warning";
  if (score >= 3) return "bg-success";
  return "bg-secondary";
});

// 檢查兩次輸入密碼是否一致
async function submitRegister() {
  if (form.password !== form.passwordConfirm) {
    Swal.fire("錯誤", "兩次輸入的密碼不一致", "error");
    return;
  }

  loading.value = true;
  try {
    await api.post("/auth/register", {
      email: form.email,
      phone: form.phone,
      password: form.password,
    });

    Swal.fire("成功", "註冊成功！請查收驗證信", "success");
    emit("success", form);
  } catch (err) {
    Swal.fire("錯誤", "註冊失敗", "error");
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.6);
  z-index: 10;
}
.progress {
  background-color: #f0f0f0;
}

.progress-bar {
  transition: width 0.3s ease;
}

.password-hint {
  color: #6c757d;
  font-weight: 500;
}
</style>
