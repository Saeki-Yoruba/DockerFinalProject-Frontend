<template>
  <main class="flex-fill d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-sm-10 col-md-7 col-lg-5">
          <div class="card shadow-sm">
            <div class="card-body p-4 p-lg-5">
              <h1 class="h4 mb-4 text-center">會員登入</h1>

              <!-- 帳號密碼登入 -->
              <form @submit.prevent="login">
                <div class="mb-3">
                  <label class="form-label">手機號碼或信箱</label>
                  <input
                    v-model="account"
                    type="text"
                    class="form-control"
                    placeholder="請輸入手機號碼或信箱"
                    required
                  />
                </div>
                <div class="mb-3">
                  <label class="form-label">密碼</label>
                  <div class="input-group">
                    <input
                      v-model="password"
                      :type="showPassword ? 'text' : 'password'"
                      class="form-control"
                      placeholder="請輸入密碼"
                      required
                    />
                    <span
                      class="input-group-text"
                      @click="showPassword = !showPassword"
                      style="cursor: pointer"
                    >
                      <i
                        :class="showPassword ? 'fa fa-eye-slash' : 'fa fa-eye'"
                      ></i>
                    </span>
                  </div>
                </div>
                <div class="d-grid mb-3">
                  <button type="submit" class="btn btn-primary">登入</button>
                </div>
              </form>

              <!-- 快速登入 -->
              <div id="quickLogin">
                <hr />
                <div class="text-center text-muted small mb-2">
                  使用您已綁定的帳號
                </div>

                <button
                  type="button"
                  class="btn btn-outline-dark w-100 mb-2"
                  @click="googleLogin"
                >
                  <i class="fa-brands fa-google"></i> 使用 Google 登入
                </button>

                <button
                  type="button"
                  class="btn btn-outline-success w-100"
                  @click="lineLogin"
                >
                  <i class="fa-brands fa-line"></i> 使用 LINE 登入
                </button>

                <hr class="my-4" />

                <div class="text-center">
                  <span class="text-muted">還沒有帳號？</span>
                  <RouterLink to="/register" class="text-decoration-none ms-1">
                    建立帳號
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute, RouterLink } from "vue-router";
import { login as apiLogin } from "@/services/authService";
import { useSessionStore } from "@/stores/sessionStore";
import api from "@/plugins/axios";

const router = useRouter();
const route = useRoute();
const session = useSessionStore();

const account = ref("");
const password = ref("");
const showPassword = ref(false);

// 判斷登入後導向位置
function getRedirectPath(roles = []) {
  const groupId = route.query.groupId;
  if (groupId) return `/menu?groupId=${groupId}`;
  if (roles.includes("ROLE_ADMIN")) return "/admin";
  if (roles.includes("ROLE_OWNER")) return "/merchant/posHome";
  if (roles.includes("ROLE_STAFF")) return "/merchant/posHome";
  return "/member";
}

// 優先判斷 groupId 的導向
function redirectAfterLogin(data) {
  const savedGroupId = sessionStorage.getItem("groupId");
  if (savedGroupId) {
    sessionStorage.removeItem("groupId");
    router.push(`/menu?groupId=${savedGroupId}`);
  } else {
    router.push(getRedirectPath(data.roles));
  }
}

// 帳號密碼登入
const login = async () => {
  try {
    const data = await apiLogin(account.value, password.value);
    session.login(data);

    Swal.fire({
      icon: "success",
      title: "登入成功",
      confirmButtonText: "進入系統",
    }).then(() => {
      redirectAfterLogin(data);
    });
  } catch (err) {
    const errorData = err.response?.data || {};
    if (errorData.code === "UNVERIFIED_ACCOUNT") {
      Swal.fire({
        icon: "error",
        title: "登入失敗",
        text: "帳號尚未驗證",
        showCancelButton: true,
        confirmButtonText: "重新寄送驗證信",
        cancelButtonText: "取消",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await resendVerification(account.value);
        }
      });
    } else {
      Swal.fire("登入失敗", errorData.message || "帳號或密碼錯誤", "error");
    }
  }
};

// 驗證信重寄
async function resendVerification(account) {
  const lastSent = localStorage.getItem("resendTimestamp");
  const now = Date.now();

  if (lastSent && now - parseInt(lastSent, 10) < 600000) {
    const remaining = Math.ceil((600000 - (now - lastSent)) / 1000);
    Swal.fire("請稍候", `請等待 ${remaining} 秒後再試`, "warning");
    return;
  }

  try {
    Swal.fire({
      title: "寄送中...",
      text: "正在重新寄送驗證信，請稍候",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    await api.post(
      "/auth/resend-verification",
      {},
      { params: { username: account } }
    );

    Swal.fire("成功", "新的驗證信已寄出！", "success");
    localStorage.setItem("resendTimestamp", now.toString());
  } catch (e) {
    Swal.fire("錯誤", "無法寄送驗證信，請稍後再試", "error");
  }
}

// login page, 點擊 Google/LINE 前
const saveGroupId = () => {
  if (route.query.groupId) {
    sessionStorage.setItem("groupId", route.query.groupId);
  }
};

// Google 快速登入
const googleLogin = async () => {
  saveGroupId();
  try {
    const { data } = await api.get("/oauth/google/login-url");
    window.location.href = data.url;
  } catch {
    Swal.fire("錯誤", "無法取得 Google 登入網址", "error");
  }
};

// LINE 快速登入
const lineLogin = async () => {
  saveGroupId();
  try {
    const { data } = await api.get("/oauth/line/login-url");
    window.location.href = data.url;
  } catch {
    Swal.fire("錯誤", "無法取得 LINE 登入網址", "error");
  }
};

// 回跳自動登入
onMounted(async () => {
  const provider = route.query.provider;
  const status = route.query.status;
  const idToken = route.query.idToken;
  const accessToken = route.query.accessToken;

  // Google login
  if (provider === "google" && status === "ready" && idToken) {
    try {
      const { data } = await api.post("/auth/google-login", { idToken });
      session.login(data);

      await Swal.fire({
        icon: "success",
        title: "登入成功",
        showConfirmButton: false,
        timer: 1200,
      });

      redirectAfterLogin(data);
    } catch {
      Swal.fire("登入失敗", "Google 帳號尚未綁定", "error");
    }
  }

  // LINE login
  if (provider === "line" && status === "ready" && accessToken) {
    try {
      const { data } = await api.post("/auth/line-login", { accessToken });
      session.login(data);

      await Swal.fire({
        icon: "success",
        title: "登入成功",
        showConfirmButton: false,
        timer: 1200,
      });

      redirectAfterLogin(data);
    } catch {
      Swal.fire("登入失敗", "LINE 帳號尚未綁定", "error");
    }
  }
});
</script>
