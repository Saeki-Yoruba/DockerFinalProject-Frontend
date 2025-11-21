<template>
  <!-- 橫幅 -->
  <Banner title="菜單" image="/images/banner-menu.png" />

  <div class="container my-4">
    <!-- 有 groupId 才顯示 SessionChooser -->
    <SessionChooser v-if="hasGroup && !canOrder" />

    <!-- 顯示當前身份 + 搜尋 -->
    <div v-if="canOrder" class="alert alert-info d-flex justify-content-between align-items-center mb-3">
      <div>
        <span v-if="session.isGuest">
          <strong>匿名：{{ session.guestName }}</strong> 點餐中
        </span>
        <span v-else-if="session.isLoggedIn">
          <strong>會員：{{ session.user?.nickname }}</strong> 點餐中
        </span>
      </div>
      <SearchBar v-model="search" />
    </div>

    <!-- 種類標籤 -->
    <CategoryTabs :categories="categories" v-model="activeCategory" />

    <!-- 菜單列表 -->
    <transition enter-active-class="animate__animated animate__fadeInRight animate__faster"
      leave-active-class="animate__animated animate__fadeOutLeft animate__faster" mode="out-in">
      <!-- 整組切換 -->
      <div class="row stagger-container" :key="`cat-${activeCategory}`">
        <div v-for="(item, index) in filteredMenu" :key="item.id"
          class="col-md-4 mb-4 menu-card animate__animated animate__fadeInUp"
          :style="{ animationDelay: `${index * 0.05}s` }">
          <MenuItem :item="item" :canOrder="canOrder" @add-to-cart="openModal" />
        </div>
      </div>
    </transition>

    <!-- 單品加購 Modal -->
    <CartModal :item="selectedItem" :show="showModal" mode="add" @close="showModal = false" @confirm="onConfirm" />

    <!-- 購物車浮動按鈕 -->
    <button v-if="canOrder" class="btn btn-primary cart-fab" @click="showCart = true">
      <i class="fa fa-shopping-cart"></i>
    </button>

    <!-- 購物車側邊欄 -->
    <CartDrawer :show="showCart" :items="cartItems" :total="totalAmount" @close="showCart = false" @edit="openEdit"
      @remove="removeItem" @submit="submitCart" />

    <!-- 編輯購物車項目 Modal -->
    <CartModal :item="editingItem" :show="editModal" mode="edit" @close="editModal = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import api from "@/plugins/axios";
import { useSessionStore } from "@/stores/sessionStore";

import Banner from "@/components/menuPage/Banner.vue";
import SearchBar from "@/components/menuPage/SearchBar.vue";
import CategoryTabs from "@/components/menuPage/CategoryTabs.vue";
import SessionChooser from "@/components/menuPage/SessionChooser.vue";
import MenuItem from "@/components/menuPage/MenuItem.vue";
import CartModal from "@/components/cart/CartModal.vue";
import CartDrawer from "@/components/cart/CartDrawer.vue";

const toast = useToast();
const route = useRoute();
const router = useRouter();
const session = useSessionStore();

// ---- 搜尋與分類 ----
const search = ref("");
const categories = ref([]);
const activeCategory = ref("全部");

// ---- 群組狀態 ----
const groupId = route.query.groupId || "";
const hasGroup = computed(() => !!groupId);
const canOrder = computed(
  () => hasGroup.value && (session.isGuest || session.isLoggedIn)
);

// ---- 菜單資料 ----
const menuItems = ref([]);

onMounted(() => {
  if (groupId) session.setGroup(groupId);
});

onMounted(async () => {
  if (!groupId) return;
  try {
    const { data } = await api.get(`/qr/verify/${groupId}`);
    console.log("QR 驗證結果:", data);
  } catch (err) {
    if (err.response?.status === 404) {
      router.replace("/invalid-qr");
    } else {
      toast.error("伺服器錯誤，請稍後再試");
    }
  }
});

onMounted(async () => {
  if (!groupId) return;
  try {
    const { data } = await api.get(`/qr/details/${groupId}`);
    if (data && data.canSubmitFirstOrder === false) {
      toast.info("訂單已送出，為你跳轉到群組訂單頁");
      router.replace(`/group-order/${groupId}`);
    }
  } catch (err) {
    toast.error("無法取得訂單狀態，請稍後再試");
  }
});

onMounted(async () => {
  try {
    const { data } = await api.get("/menu/customer");
    const items = [];
    data.categories.forEach((cat) => {
      cat.products.forEach((p) => {
        items.push({
          ...p,
          categoryId: cat.categoryId,
          category: cat.categoryName,
        });
      });
    });
    menuItems.value = items;
    categories.value = ["全部", ...data.categories.map((c) => c.categoryName)];
  } catch (err) {
    toast.error("無法載入菜單，請稍後再試");
  }
});

// ---- 過濾菜單 ----
const filteredMenu = computed(() =>
  menuItems.value.filter((item) => {
    const matchCategory =
      activeCategory.value === "全部" || item.category === activeCategory.value;
    const matchSearch =
      !search.value ||
      item.name.toLowerCase().includes(search.value.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.value.toLowerCase());
    return matchCategory && matchSearch;
  })
);

// ---- 購物車狀態（輪詢）----
const cartItems = ref([]);
const totalAmount = ref(0);
let pollTimer = null;

const fetchCartStatus = async () => {
  if (!session.groupId) return;
  try {
    const { data } = await api.get(
      `/customer/order/${session.groupId}/status`
    );

    const items = [];
    data.cartItems.forEach((order) => {
      order.orderItems.forEach((oi) => {
        items.push({
          cartItemId: oi.id,
          productId: oi.products.id,
          userId: order.userId,
          userName: order.userNickname,
          name: oi.products.name,
          price: oi.unitPrice,
          quantity: oi.quantity,
          note: oi.note,
          image: oi.products.image,
        });
      });
    });

    cartItems.value = items;
    totalAmount.value = data.grandTotal || 0;

    if (data.canSubmitFirstOrder === false) {
      router.replace(`/group-order/${session.groupId}`);
    }
  } catch (err) {
    console.error("❌ 載入購物車狀態失敗", err);
  }
};

onMounted(() => {
  fetchCartStatus();
  pollTimer = setInterval(fetchCartStatus, 1000);
});
onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer);
});

// ---- 購物車操作 ----
const selectedItem = ref(null);
const showModal = ref(false);
const editingItem = ref(null);
const editModal = ref(false);
const showCart = ref(false);

const onConfirm = (item) => {
  fetchCartStatus();
};
const removeItem = async (productId) => {
  if (!session.groupId) return toast.error("群組 ID 不存在");
  try {
    const { data } = await api.delete(
      `/customer/order/${session.groupId}/cart/items/${productId}`,
      {
        params: {
          userType: session.isGuest ? "TEMP" : "REGISTERED",
          userId: session.isGuest ? session.tempUserId : session.user?.id,
        },
      }
    );
    if (data.success) {
      toast.success(data.message || "已移除商品");
      fetchCartStatus();
    } else {
      toast.error(data.message || "移除失敗");
    }
  } catch {
    toast.error("只能刪除自己的訂單");
  }
};
const submitCart = () => fetchCartStatus();
const openModal = (item) => {
  if (!canOrder.value) return;
  selectedItem.value = { ...item, quantity: 1, note: "" };
  showModal.value = true;
};
const openEdit = (item) => {
  editingItem.value = { ...item };
  editModal.value = true;
};
</script>

<style scoped>
.cart-fab {
  position: fixed;
  bottom: 20px;
  right: 20px;
  border-radius: 50%;
  width: 60px;
  height: 60px;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 調整 animate.css 的速度 */
.animate__fadeInRight,
.animate__fadeOutLeft {
  animation-duration: 0.4s !important;
}

/* 先隱藏，等動畫觸發 */
.menu-card {
  opacity: 0;
  transform: translateX(50px);
  animation: cardIn 0.2s forwards;
}

@keyframes cardIn {
  from {
    opacity: 0;
    transform: translateX(50px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
