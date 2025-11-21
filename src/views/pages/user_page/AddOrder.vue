<template>
  <!-- 橫幅 -->
  <Banner title="加點" image="/images/banner-menu.png" />

  <div class="container my-4">
    <!-- 有 groupId 才顯示 SessionChooser -->
    <SessionChooser v-if="hasGroup && !canOrder" />

    <!-- 顯示身份 + 搜尋 -->
    <div v-if="canOrder" class="alert alert-info d-flex justify-content-between align-items-center mb-3">
      <div>
        <span v-if="session.isGuest"><strong>匿名：{{ session.guestName }}</strong> 點餐中</span>
        <span v-else-if="session.isLoggedIn"><strong>會員：{{ session.user?.nickname }}</strong> 點餐中</span>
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

    <!-- 單品 Modal (直接送出加點) -->
    <CartModalAdd :item="selectedItem" :show="showModal" @close="showModal = false" @updated="goGroupOrder" />

    <!-- 回到群組訂單浮動按鈕 -->
    <button v-if="canOrder" class="btn btn-primary cart-fab" @click="goGroupOrder">
      <i class="fa fa-list"></i>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useToast } from "vue-toastification"
import api from "@/plugins/axios"

import Banner from "@/components/menuPage/Banner.vue";
import SearchBar from "@/components/menuPage/SearchBar.vue";
import CategoryTabs from "@/components/menuPage/CategoryTabs.vue";
import MenuItem from "@/components/menuPage/MenuItem.vue"
import CartModalAdd from "@/components/cart/CartModalAdd.vue"
import SessionChooser from "@/components/menuPage/SessionChooser.vue"
import { useSessionStore } from "@/stores/sessionStore"

const toast = useToast()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()

// group 判斷
const groupId = route.query.groupId || ""
const hasGroup = computed(() => !!groupId)
const canOrder = computed(() => hasGroup.value && (session.isGuest || session.isLoggedIn))

// 菜單
const menuItems = ref([])
const categories = ref([])
const activeCategory = ref("全部")
const search = ref("")

onMounted(async () => {
  if (!groupId) return
  try {
    const { data } = await api.get(`/qr/verify/${groupId}`)
    console.log("✅ QR 驗證結果:", data)
  } catch (err) {
    if (err.response?.status === 404) {
      console.warn("❌ 無效 QR Code")
      router.replace("/invalid-qr")
    } else {
      console.error("❌ 檢查群組狀態失敗:", err)
      toast.error("伺服器錯誤，請稍後再試")
    }
  }
})

onMounted(async () => {
  if (!groupId) return
  try {
    const { data } = await api.get(`/qr/details/${groupId}`)
    if (data && data.canAddOrder === false) {
      toast.info("結帳後無法再加點，為你跳轉到群組訂單頁")
      router.replace(`/group-order/${groupId}`)
    }
  } catch (err) {
    console.error("❌ 檢查群組狀態失敗:", err)
    toast.error("無法取得訂單狀態，請稍後再試")
  }
})

onMounted(async () => {
  try {
    const { data } = await api.get("/menu/customer")
    const items = []
    data.categories.forEach(cat => {
      cat.products.forEach(p => {
        items.push({ ...p, categoryId: cat.categoryId, category: cat.categoryName })
      })
    })
    menuItems.value = items
    categories.value = ["全部", ...data.categories.map(c => c.categoryName)]
  } catch (err) {
    console.error("載入菜單失敗", err)
    toast.error("無法載入菜單，請稍後再試")
  }
})

const filteredMenu = computed(() => {
  return menuItems.value.filter((item) => {
    const matchCategory = activeCategory.value === "全部" || item.category === activeCategory.value
    const matchSearch =
      !search.value ||
      item.name.toLowerCase().includes(search.value.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.value.toLowerCase())
    return matchCategory && matchSearch
  })
})

// modal 狀態
const selectedItem = ref(null)
const showModal = ref(false)

// 打開 Modal
const openModal = (item) => {
  if (!canOrder.value) return
  selectedItem.value = { ...item }
  showModal.value = true
}

// 加點後 → 跳轉到群組訂單頁
const goGroupOrder = () => {
  router.replace(`/group-order/${groupId}`)
}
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
