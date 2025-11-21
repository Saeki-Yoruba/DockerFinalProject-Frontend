<template>
  <div class="card shadow-sm">
    <div class="card-body">
      <h2 class="h5 mb-4">我的訂單</h2>

      <!-- 尚無訂單 -->
      <div v-if="orders.length === 0" class="text-center text-muted py-4">
        <p>目前沒有任何訂單記錄</p>
        <RouterLink to="/menu" class="btn btn-outline-primary"
          >前往點餐</RouterLink
        >
      </div>

      <!-- 訂單列表 -->
      <div v-else>
        <div
          v-for="order in orders"
          :key="order.id"
          class="border rounded p-3 mb-3"
        >
          <div class="d-flex justify-content-between align-items-center mb-2">
            <div>
              <strong>訂單編號：</strong>{{ order.orderCode }}<br />
              <small class="text-muted">
                建立時間：{{ formatDate(order.createdAt) }}
              </small>
            </div>
            <span class="badge" :class="badgeClass(order.status)">
              {{ renderStatus(order.status) }}
            </span>
          </div>

          <ul class="list-unstyled small mb-2">
            <li v-for="(item, idx) in order.items" :key="idx">
              {{ item.productName }} × {{ item.quantity }}
              <span v-if="item.note" class="text-muted"
                >（{{ item.note }}）</span
              >
            </li>
          </ul>

          <div class="text-end fw-bold">
            總金額：NT$ {{ order.totalAmount }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/plugins/axios";

const orders = ref([]);

// 載入我的訂單
const fetchOrders = async () => {
  try {
    const res = await api.get("/users/me/orders", {
      params: {
        page: 0,
        size: 5,
        sort: "createdAt,desc",
      },
    });
    orders.value = res.data.content; // 取 PageResponse.content
  } catch (err) {
    console.error("載入訂單失敗", err);
  }
};

onMounted(fetchOrders);

// 工具函式
const formatDate = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
};

const renderStatus = (status) => {
  switch (status) {
    case "已付款":
    case "PAID":
      return "已付款";
    case "未付款":
    case "UNPAID":
      return "未付款";
    case "已取消":
    case "CANCELLED":
      return "已取消";
    default:
      return "處理中";
  }
};

const badgeClass = (status) => {
  switch (status) {
    case "已付款":
    case "PAID":
      return "text-bg-success";
    case "未付款":
    case "UNPAID":
      return "text-bg-warning";
    case "已取消":
    case "CANCELLED":
      return "text-bg-secondary";
    default:
      return "text-bg-info";
  }
};
</script>

<style scoped>
.card {
  padding: 10px;
}
</style>
