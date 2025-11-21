<template>
  <aside class="merchant-sidebar text-white p-3">
    <h4 class="mb-4 d-flex align-items-center gap-2">
      <RouterLink to="/merchant/posHome" class="nav-link">
        POS 後台
      </RouterLink>
    </h4>

    <ul class="nav nav-pills flex-column gap-2">
      <li class="nav-item">
        <RouterLink to="/merchant/posHome" class="nav-link text-start">
          <i class="fa fa-home me-2"></i> 首頁
        </RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/merchant/pos" class="nav-link text-start">
          <i class="fa fa-cash-register me-2"></i> POS
        </RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/merchant/qr-codes" class="nav-link text-start">
          <i class="fa fa-qrcode me-2"></i> QR碼
        </RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/merchant/orders" class="nav-link text-start">
          <i class="fa fa-receipt me-2"></i> 訂單管理
        </RouterLink>
      </li>
      <li class="nav-item">
        <RouterLink to="/merchant/reservations" class="nav-link text-start">
          <i class="fa fa-calendar-check me-2"></i> 預約管理
        </RouterLink>
      </li>

      <!-- 僅 OWNER 可見 -->
      <li v-if="isOwner() || isAdmin()" class="nav-item">
        <RouterLink to="/merchant/products" class="nav-link text-start">
          <i class="fa fa-box me-2"></i> 商品管理
        </RouterLink>
      </li>
      <li v-if="isOwner() || isAdmin()" class="nav-item">
        <RouterLink to="/merchant/products-category" class="nav-link text-start">
          <i class="fa fa-table-list me-2"></i> 商品種類管理
        </RouterLink>
      </li>
      <li v-if="isOwner() || isAdmin()" class="nav-item">
        <RouterLink to="/merchant/employees" class="nav-link text-start">
          <i class="fa fa-users-cog me-2"></i> 員工管理
        </RouterLink>
      </li>
      <li v-if="isOwner() || isAdmin()" class="nav-item">
        <RouterLink to="/merchant/setting" class="nav-link text-start">
          <i class="fa fa-clock me-2"></i> 營時管理
        </RouterLink>
      </li>
      <li v-if="isOwner() || isAdmin()" class="nav-item">
        <RouterLink to="/merchant/store-setting" class="nav-link text-start">
          <i class="fa fa-cog me-2"></i> 商店設定
        </RouterLink>
      </li>
      <li v-if="isOwner() || isAdmin()" class="nav-item">
        <RouterLink to="/merchant/analytics" class="nav-link text-start">
          <i class="fa fa-chart-line me-2"></i> 商品報表
        </RouterLink>
      </li>

      <!-- 登出按鈕 -->
      <div class="mt-auto">
        <a href="#" class="nav-link text-start text-danger" @click.prevent="logout">
          <i class="fa fa-sign-out-alt me-2"></i> 登出
        </a>
      </div>
    </ul>
  </aside>
</template>

<script setup>
import { RouterLink, useRouter } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";

const session = useSessionStore();
const router = useRouter();

function logout() {
  Swal.fire({
    icon: "question",
    title: "確定要登出嗎？",
    showCancelButton: true,
    confirmButtonText: "登出",
    cancelButtonText: "取消",
  }).then((result) => {
    if (result.isConfirmed) {
      session.logout();
      router.push("/");
      Swal.fire("已登出", "您已成功登出系統", "success");
    }
  });
}

function isOwner() {
  return session.user?.roles?.includes("ROLE_OWNER");
}

function isAdmin() {
  return session.user?.roles?.includes("ROLE_ADMIN");
}
</script>

<style scoped>
.merchant-sidebar {
  width: 240px;
  background: #0f172a;
  min-height: 100vh;
  position: sticky;
  top: 0;
}

.merchant-sidebar .nav-link {
  color: #e5e7eb;
  border-radius: 10px;
  padding: 0.6rem 0.75rem;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    transform 0.15s ease;
}

.merchant-sidebar .nav-link:hover {
  background: #111827;
  color: #fff;
  transform: translateX(2px);
  border: 1px solid #1f2937;
}

.merchant-sidebar .router-link-active {
  background: #111827;
  color: #fff;
  border: 1px solid #334155;
}

.merchant-sidebar i {
  width: 1.25rem;
  text-align: center;
}
</style>
