<template>
  <div class="actions border-0 mx-auto">
    <div class="card-body py-3">
      <div
        class="d-flex flex-wrap justify-content-center gap-2 flex-column flex-sm-row"
      >
        <RouterLink to="/menu" class="btn btn-md btn-home-menu">
          📖 查看菜單
        </RouterLink>

        <RouterLink to="/reservation" class="btn btn-md btn-home-reservation">
          🗓️ 線上預約
        </RouterLink>

        <RouterLink
          v-if="!session.isLoggedIn"
          to="/login"
          class="btn btn-md btn-home-login"
        >
          🔐 會員登入
        </RouterLink>

        <RouterLink
          v-if="session.isUser()"
          to="/member"
          class="btn btn-md btn-home-member"
        >
          👤 會員中心
        </RouterLink>

        <RouterLink
          v-if="session.isStore() || session.isAdmin()"
          to="/merchant/posHome"
          class="btn btn-md btn-home-store"
        >
          🏪 店家後台
        </RouterLink>

        <RouterLink
          v-if="session.isAdmin()"
          to="/admin"
          class="btn btn-md btn-home-admin"
        >
          🛡️ 管理後台
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";

const session = useSessionStore();
</script>

<style scoped>
.btn-md {
  padding: 0.6rem 1.25rem;
  font-size: 1.2rem;
  border-radius: 999px;
  /* 膠囊圓角 */
  transition: all 0.25s ease;
  border: none;
  /* 移除邊框，讓漸層更乾淨 */
  color: #fff;
}

.actions .d-flex {
  flex-direction: row;
  /* 預設橫排 */
}

@media (max-width: 576px) {
  .actions .d-flex {
    flex-direction: column;
    /* 手機直排 */
    align-items: center;
    /* 水平置中 */
  }

  .actions .btn-md {
    width: 50%;
    /* 手機版固定寬度，不會全滿 */
    max-width: 260px;
    /* 限制最大寬度，避免太長 */
  }
}

/* 菜單：藍紫漸層 */
.btn-home-menu {
  background: linear-gradient(135deg, #0d6efd, #6610f2);
}

.btn-home-menu:hover {
  background: linear-gradient(135deg, #6610f2, #0d6efd);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 16px rgba(13, 110, 253, 0.3);
}

/* 預約：橘黃漸層 */
.btn-home-reservation {
  background: linear-gradient(135deg, #ffc107, #fd7e14);
}

.btn-home-reservation:hover {
  background: linear-gradient(135deg, #fd7e14, #ffc107);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 16px rgba(253, 126, 20, 0.3);
}

/* 登入：灰黑漸層 */
.btn-home-login {
  background: linear-gradient(135deg, #495057, #212529);
}

.btn-home-login:hover {
  background: linear-gradient(135deg, #212529, #495057);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 16px rgba(33, 37, 41, 0.3);
}

/* 會員：綠色漸層 */
.btn-home-member {
  background: linear-gradient(135deg, #20c997, #198754);
}

.btn-home-member:hover {
  background: linear-gradient(135deg, #198754, #20c997);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 16px rgba(25, 135, 84, 0.3);
}

/* 店家後台：青藍漸層 */
.btn-home-store {
  background: linear-gradient(135deg, #0dcaf0, #0d6efd);
}

.btn-home-store:hover {
  background: linear-gradient(135deg, #0d6efd, #0dcaf0);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 16px rgba(13, 202, 240, 0.3);
}

/* 管理後台：紅色漸層 */
.btn-home-admin {
  background: linear-gradient(135deg, #dc3545, #b02a37);
}

.btn-home-admin:hover {
  background: linear-gradient(135deg, #b02a37, #dc3545);
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 16px rgba(220, 53, 69, 0.3);
}

/* 點下去的回饋 */
.btn-md:active {
  transform: scale(0.95);
}
</style>
