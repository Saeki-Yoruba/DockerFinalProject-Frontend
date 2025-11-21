<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-3">
    <!-- 左側 Logo + 使用者資訊 -->
    <div class="d-flex align-items-center">
      <RouterLink to="/" class="navbar-brand me-3">
        <img
          src="/images/logo.png"
          alt="點餐系統 Logo"
          width="60"
          height="25"
          class="d-inline-block align-text-top"
        />
      </RouterLink>

      <!-- 已登入會員顯示暱稱 + 頭像 -->
      <span
        v-if="session.isLoggedIn"
        class="navbar-text text-light small d-flex align-items-center"
      >
        <img
          v-if="session.user?.avatar"
          :src="session.user.avatar"
          alt="頭像"
          class="rounded-circle me-2"
          style="
            width: 28px;
            height: 28px;
            object-fit: contain;
            border: 1px solid #ddd;
          "
        />
        {{ session.user?.nickname || "會員" }} 您好
      </span>

      <!-- 匿名 Guest -->
      <span v-else-if="session.isGuest" class="navbar-text text-light small">
        Hi, {{ session.guestName }}
      </span>
    </div>

    <!-- 漢堡按鈕 -->
    <button
      class="navbar-toggler"
      type="button"
      data-bs-toggle="collapse"
      data-bs-target="#navbarNav"
      aria-controls="navbarNav"
      aria-expanded="false"
      aria-label="Toggle navigation"
    >
      <span class="navbar-toggler-icon"></span>
    </button>

    <!-- 收合區 -->
    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav ms-auto">
        <!-- 菜單 -->
        <li class="nav-item">
          <RouterLink to="/menu" class="nav-link">菜單</RouterLink>
        </li>

        <!-- 預約（只有店家啟用時才顯示） -->
        <li class="nav-item" v-if="storeStatus.isActive">
          <RouterLink to="/reservation" class="nav-link">預約</RouterLink>
        </li>

        <!-- 未登入 / 匿名 Guest 都能看到註冊登入 -->
        <template v-if="!session.isLoggedIn || session.isGuest">
          <li class="nav-item">
            <RouterLink to="/login" class="nav-link" @click="forceLeave"
              >登入</RouterLink
            >
          </li>
          <li class="nav-item">
            <RouterLink to="/register" class="nav-link" @click="forceLeave"
              >註冊</RouterLink
            >
          </li>
          <li v-if="session.isGuest" class="nav-item">
            <a href="#" class="nav-link" @click.prevent="logout">離開群組</a>
          </li>
        </template>

        <!-- 已登入一般會員 -->
        <template
          v-else-if="
            session.isLoggedIn && session.user?.roles?.includes('ROLE_USER')
          "
        >
          <li class="nav-item">
            <RouterLink to="/member" class="nav-link">會員中心</RouterLink>
          </li>
          <li class="nav-item">
            <a href="#" class="nav-link" @click.prevent="logout">登出</a>
          </li>
        </template>

        <!-- 已登入其他角色 -->
        <template v-else-if="session.isLoggedIn">
          <li class="nav-item">
            <a href="#" class="nav-link" @click.prevent="logout">登出</a>
          </li>
        </template>
      </ul>
    </div>
  </nav>
</template>

<script setup>
import { RouterLink, useRouter } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";
import { useStoreStatusStore } from "@/stores/storeStatus";
import api from "@/plugins/axios";

const session = useSessionStore();
const storeStatus = useStoreStatusStore();
const router = useRouter();

// Guest 進入登入/註冊 → 自動離開群組
function forceLeave() {
  if (session.isGuest) {
    session.logout();
  }
}

async function logout() {
  const isGuest = session.isGuest;

  Swal.fire({
    icon: "question",
    title: isGuest ? "要離開群組嗎？" : "確定要登出嗎？",
    showCancelButton: true,
    confirmButtonText: isGuest ? "離開" : "登出",
    cancelButtonText: "取消",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        if (isGuest && session.tempUserId) {
          await api.delete(`/temp-user/${session.tempUserId}`);
        }
      } catch (err) {
        Swal.fire("警告", "後端刪除臨時用戶失敗，但已離開前端群組", "warning");
      }

      session.logout();
      router.push("/");

      Swal.fire(
        isGuest ? "已離開" : "已登出",
        isGuest ? "您已退出群組點餐" : "您已成功登出系統",
        "success"
      );
    }
  });
}
</script>

<style scoped>
.navbar-brand img {
  max-height: 50px;
  width: auto;
}
</style>
