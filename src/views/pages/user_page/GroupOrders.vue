<template>
  <div class="container my-4">
    <GroupOrderHeader
      :group-id="group.groupId"
      :table-no="group.tableId"
      :can-add-order="group.canAddOrder"
      :can-submit-first-order="group.canSubmitFirstOrder"
      :order-group="group.orderGroup"
    />

    <!-- 載入中 -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border" role="status"></div>
      <div class="text-muted mt-3">載入中…</div>
    </div>

    <!-- 沒有任何訂單 -->
    <div
      v-else-if="!group.cartItems?.length && !group.submittedOrders?.length"
      class="text-center py-5"
    >
      <p class="lead">目前群組內沒有訂單</p>
      <RouterLink
        :to="`/menu?groupId=${group.groupId}`"
        class="btn btn-primary"
      >
        去點餐
      </RouterLink>
    </div>

    <!-- Filter -->
    <div v-else class="mb-3 d-flex align-items-center gap-2">
      <label class="fw-bold">篩選：</label>
      <select v-model="filterType" class="form-select w-auto">
        <option value="ALL">全部訂單</option>
        <option value="MINE">只看我的</option>
        <option value="TEMP">只看匿名</option>
        <option value="REGISTERED">只看會員</option>
      </select>
    </div>

    <!-- 桌機 (Table) -->
    <div v-if="filteredOrders.length" class="d-none d-md-block">
      <GroupOrderTable :orders="filteredOrders" />
    </div>

    <!-- 手機 (Cards) -->
    <div v-if="filteredOrders.length" class="d-block d-md-none">
      <GroupOrderCards :orders="filteredOrders" />
    </div>

    <!-- 訂單總額 -->
    <div v-if="group.grandTotal > 0" class="mt-3 text-end fw-bold">
      訂單總額：NT$ {{ totalAmount }}
    </div>

    <!-- 動作按鈕 -->
    <div
      v-if="filteredOrders.length"
      class="mt-3 d-flex justify-content-between"
    >
      <RouterLink
        :to="`/add-order?groupId=${group.groupId}`"
        class="btn btn-outline-secondary"
      >
        返回點餐頁追加點
      </RouterLink>
      <button class="btn btn-success" @click="goCheckout">前往買單</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useSessionStore } from "@/stores/sessionStore";
import api from "@/plugins/axios";

import GroupOrderHeader from "@/components/orders/GroupOrderHeader.vue";
import GroupOrderTable from "@/components/orders/GroupOrderTable.vue";
import GroupOrderCards from "@/components/orders/GroupOrderCards.vue";

const route = useRoute();
const router = useRouter();
const checkoutStore = useCheckoutStore();
const session = useSessionStore();

const group = ref({
  groupId: "",
  status: "",
  createdAt: "",
  cartItems: [],
  submittedOrders: [],
  grandTotal: 0,
});
const loading = ref(true);

const filterType = ref("ALL");

let pollTimer = null;

// 取群組狀態的方法
const fetchGroupStatus = async () => {
  try {
    const groupId = route.params.groupId;
    const { data } = await api.get(`/customer/order/${groupId}/status`);
    group.value = data;
  } catch (err) {
    console.error("❌ 載入群組訂單失敗:", err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchGroupStatus();
  pollTimer = setInterval(fetchGroupStatus, 1000); // 每秒刷新一次
});

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer);
});

const totalAmount = computed(() => group.value.grandTotal || 0);

const filteredOrders = computed(() => {
  if (!group.value.submittedOrders) return [];
  return group.value.submittedOrders.filter((order) => {
    if (filterType.value === "ALL") return true;
    if (filterType.value === "MINE") {
      return (
        order.userId == session.user?.id || order.userId == session.tempUserId
      );
    }
    if (filterType.value === "TEMP") {
      return order.userType === "TEMP";
    }
    if (filterType.value === "REGISTERED") {
      return order.userType === "REGISTERED";
    }
    return true;
  });
});

const goCheckout = () => {
    checkoutStore.setGroup(group.value)
    router.push({ name: "PaymentCheckout" })
}
</script>
