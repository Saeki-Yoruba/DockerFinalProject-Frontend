<template>
  <div class="card shadow-sm">
    <div class="card-body">
      <h2 class="h5 mb-4">新增快速登入方法</h2>

      <!-- Google -->
      <div class="d-flex align-items-center border p-3 rounded mb-3">
        <i class="fa-brands fa-google fa-lg text-danger me-3"></i>
        <div class="flex-fill">
          <div class="fw-semibold">Google</div>
          <div class="text-muted small">
            <template v-if="linked.google.bound">已綁定</template>
            <template v-else>尚未綁定</template>
          </div>
        </div>
        <template v-if="!linked.google.bound">
          <button
            type="button"
            class="btn btn-outline-dark"
            @click="bind('google')"
          >
            綁定
          </button>
        </template>
        <template v-else>
          <button
            type="button"
            class="btn btn-outline-danger"
            @click="unbind('google')"
          >
            解除綁定
          </button>
        </template>
      </div>

      <!-- LINE -->
      <div class="d-flex align-items-center border p-3 rounded mb-3">
        <i class="fa-brands fa-line fa-lg text-success me-3"></i>
        <div class="flex-fill">
          <div class="fw-semibold">LINE</div>
          <div class="text-muted small">
            <template v-if="linked.line.bound">已綁定</template>
            <template v-else>尚未綁定</template>
          </div>
        </div>
        <template v-if="!linked.line.bound">
          <button
            type="button"
            class="btn btn-outline-success"
            @click="bind('line')"
          >
            綁定
          </button>
        </template>
        <template v-else>
          <button
            type="button"
            class="btn btn-outline-danger"
            @click="unbind('line')"
          >
            解除綁定
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted } from "vue";
import { useRoute } from "vue-router";
import api from "@/plugins/axios";

// 綁定狀態
const linked = reactive({
  google: { bound: false },
  line: { bound: false },
});

/**
 * 綁定第三方登入
 */
const bind = async (provider) => {
  try {
    let endpoint = "";
    if (provider === "google") {
      endpoint = "/oauth/google/login-url?mode=bind";
    } else if (provider === "line") {
      endpoint = "/oauth/line/login-url?mode=bind";
    }

    const { data } = await api.get(endpoint);
    window.location.href = data.url; // 跳轉至 Google/LINE OAuth
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "綁定失敗",
      text: `無法取得 ${provider.toUpperCase()} 登入網址`,
    });
  }
};

/**
 * 解除綁定第三方登入
 */
const unbind = async (provider) => {
  const confirm = await Swal.fire({
    icon: "warning",
    title: `確定要解除 ${provider.toUpperCase()} 綁定嗎？`,
    text: `解除後將無法再使用 ${provider.toUpperCase()} 快速登入`,
    showCancelButton: true,
    confirmButtonText: "解除綁定",
    cancelButtonText: "取消",
    reverseButtons: true,
  });

  if (!confirm.isConfirmed) return;

  try {
    if (provider === "google") {
      await api.delete("/users/me/unbind-google");
      linked.google.bound = false;
    } else if (provider === "line") {
      await api.delete("/users/me/unbind-line");
      linked.line.bound = false;
    }
    Swal.fire({
      icon: "success",
      title: "解除綁定成功",
      text: `${provider.toUpperCase()} 已解除綁定`,
      timer: 2000,
    });
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "解除綁定失敗",
      text: "請重新嘗試",
    });
  }
};

const route = useRoute();

onMounted(async () => {
  const provider = route.query.provider;
  const status = route.query.status;
  const accessToken = route.query.accessToken; // LINE 回傳 accessToken
  const idToken = route.query.idToken; // Google 回傳 idToken

  // 綁定 callback - Google
  if (provider === "google" && status === "ready" && idToken) {
    try {
      const { data } = await api.post("/users/me/bind-google", { idToken });
      linked.google.bound = true;

      Swal.fire({
        icon: "success",
        title: "Google 綁定成功",
        text: `綁定帳號：${data.email}`,
        timer: 2000,
      });
    } catch (err) {
      if (err.response && err.response.data) {
        const errData = err.response.data;
        Swal.fire({
          icon: "error",
          title: `${errData.error} (${errData.status})`,
          text: errData.message || "綁定失敗",
        });
      } else {
        Swal.fire("錯誤", "無法連線到伺服器", "error");
      }
    }
  }

  // 綁定 callback - LINE
  if (provider === "line" && status === "ready" && accessToken) {
    try {
      const { data } = await api.post("/users/me/bind-line", { accessToken });
      linked.line.bound = true;

      const displayName = decodeURIComponent(route.query.name || "");

      Swal.fire({
        icon: "success",
        title: "LINE 綁定成功",
        text: `綁定帳號：${displayName || data.name || "未知使用者"}`,
        timer: 2000,
      });
    } catch (err) {
      if (err.response && err.response.data) {
        const errData = err.response.data;
        Swal.fire({
          icon: "error",
          title: `${errData.error} (${errData.status})`,
          text: errData.message || "綁定失敗",
        });
      } else {
        Swal.fire("錯誤", "無法連線到伺服器", "error");
      }
    }
  }

  // 初始化狀態
  try {
    const { data } = await api.get("/users/me");
    linked.google.bound = !!data.googleUid;
    linked.line.bound = !!data.lineUid;
  } catch (err) {
    console.error("載入使用者資料失敗", err);
  }
});
</script>

<style scoped>
.card {
  padding: 10px;
}

.d-flex {
  transition: background-color 0.2s;
}

.d-flex:hover {
  background-color: #f8f9fa;
}
</style>
