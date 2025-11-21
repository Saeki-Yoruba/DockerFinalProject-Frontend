<template>
  <div class="container my-4">
    <h1 class="h4 mb-4 text-center text-md-start">會員中心</h1>

    <!-- 手機版：選單下拉 -->
    <div class="row d-md-none mb-3">
      <div class="col-12 px-2">
        <select
          class="form-select w-100"
          v-model="currentRoute"
          @change="router.push(currentRoute)"
        >
          <option value="/member/info">會員資料</option>
          <option value="/member/orders">訂單紀錄</option>
          <option value="/member/points">點數查詢</option>
          <option value="/member/social">新增快速登入方法</option>
        </select>
      </div>
    </div>

    <div class="row">
      <!-- 桌機版：側邊選單 -->
      <div class="col-md-3 d-none d-md-block">
        <ul class="list-group">
          <RouterLink
            to="/member/info"
            class="list-group-item"
            :class="{ active: route.path === '/member/info' }"
          >
            會員資料
          </RouterLink>
          <RouterLink
            to="/member/orders"
            class="list-group-item"
            :class="{ active: route.path === '/member/orders' }"
          >
            我的訂單
          </RouterLink>
          <RouterLink
            to="/member/points"
            class="list-group-item"
            :class="{ active: route.path === '/member/points' }"
          >
            點數紀錄
          </RouterLink>
          <RouterLink
            to="/member/social"
            class="list-group-item"
            :class="{ active: route.path === '/member/social' }"
          >
            綁定快速登入
          </RouterLink>
          <a
            href="#"
            class="list-group-item text-danger"
            @click.prevent="logout"
            >登出</a
          >
        </ul>
      </div>

      <!-- 子頁面 -->
      <div class="col-md-9">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";

const route = useRoute();
const router = useRouter();
const session = useSessionStore();

// 手機版選單控制
const currentRoute = ref(route.path);
watch(
  () => route.path,
  (newVal) => {
    currentRoute.value = newVal;
  }
);

const logout = async () => {
  const res = await Swal.fire({
    title: "確定要登出？",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "登出",
    cancelButtonText: "取消",
  });
  if (res.isConfirmed) {
    session.logout();

    await Swal.fire({
      icon: "success",
      title: "已登出",
      timer: 1500,
      showConfirmButton: false,
    });

    router.push("/"); // 導回首頁
  }
};
</script>
