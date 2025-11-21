import Home from "@/views/pages/user_page/Home.vue";
import MerchantHome from "@/views/pages/merchant_page/MerchantHome.vue";
import Menu from "@/views/pages/user_page/Menu.vue";
import GroupOrders from "@/views/pages/user_page/GroupOrders.vue";
import MerchantOrders from "@/views/pages/MerchantOrders.vue";
import PaymentCheckout from "@/components/payment/PaymentCheckout.vue";
import PaymentResult from "@/components/payment/PaymentResult.vue";
import LayoutEditor from "@/components/pos/LayoutEditor.vue";
import MerchantPOS from "@/views/pages/MerchantPOS.vue";
import MerchantProducts from "@/views/pages/MerchantProducts.vue";
import MerchantReservation from "@/views/pages/MerchantReservation.vue";
import Reservation from "@/views/pages/Reservation.vue";
import MerchantLayout from "@/views/MerchantLayout.vue";
import UserLayout from "@/views/UserLayout.vue";
import MemberCenter from "@/views/pages/user_page/MemberCenter.vue";
import MemberHome from "@/components/member/MemberHome.vue";
import MemberInfo from "@/components/member/MemberInfo.vue";
import MemberSocial from "@/components/member/MemberSocial.vue";
import MemberOrders from "@/components/member/MemberOrders.vue";
import MemberPoints from "@/components/member/MemberPoints.vue";
import Login from "@/views/pages/user_page/Login.vue";
import Register from "@/views/pages/user_page/Register.vue";
import Employee from "@/views/pages/merchant_page/Employee.vue";
import CartDrawer from "@/components/cart/CartDrawer.vue";
import QrCodes from "@/views/pages/QR-codes.vue";
import MerchantSettings from "@/views/pages/MerchantSettings.vue";
import AdminLayout from "@/views/AdminLayout.vue";
import AdminDashboard from "@/views/pages/admin_page/AdminDashboard.vue";
import AdminRbac from "@/views/pages/admin_page/AdminRbac.vue";
import AdminUsers from "@/views/pages/admin_page/AdminUsers.vue";
import Forbidden from "@/components/error/Forbidden.vue";
import StoreSettings from "@/components/admin/StoreSettings.vue";
import AdminRoles from "@/views/pages/admin_page/AdminRoles.vue";
import AdminPermissions from "@/views/pages/admin_page/AdminPermissions.vue";
import Verify from "@/components/auth/Verify.vue";
import StoreDisabled from "@/components/error/StoreDisabled.vue";
import MerchantProductCategory from "@/views/pages/MerchantProductCategory.vue";
import MerchantStoreSetting from "@/views/pages/merchant_page/MerchantStoreSetting.vue";
import AddOrder from "@/views/pages/user_page/AddOrder.vue";
import { createRouter, createWebHistory } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";
import { useStoreStatusStore } from "@/stores/storeStatus";
import InvalidQr from "@/components/error/InvalidQr.vue";
import Analytics from "@/views/pages/merchant_page/Analytics.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ---- User (Navbar + Footer) ----
    {
      path: "/",
      component: UserLayout,
      children: [
        { path: "", component: Home }, // 無限制，任何人都能看
        { path: "verify", component: Verify },
        { path: "menu", component: Menu },
        { path: "add-order", component: AddOrder },
        { path: "cart", component: CartDrawer },
        { path: "login", component: Login },
        { path: "register", component: Register },
        {
          path: "member",
          name: "MemberCenter",
          component: MemberCenter,
          meta: { categories: ["USER"] },
          children: [
            { path: "", name: "MemberHome", component: MemberHome },
            { path: "info", name: "MemberInfo", component: MemberInfo },
            {
              path: "social",
              name: "MemberSocialAccount",
              component: MemberSocial,
            },
            { path: "orders", name: "MemberOrders", component: MemberOrders },
            { path: "points", name: "MemberPoints", component: MemberPoints },
          ],
        },
        { path: "reservation", component: Reservation },
        { path: "group-order/:groupId?", component: GroupOrders },
        {
          path: "/payment/checkout/:groupId",
          name: "PaymentCheckout",
          component: PaymentCheckout,
        },
        {
          path: "payment/result",
          name: "PaymentResult",
          component: PaymentResult,
        },
      ],
    },

    // ---- Merchant POS (Sidebar) ----
    {
      path: "/merchant",
      component: MerchantLayout,
      meta: { categories: ["STORE"] },
      children: [
        { path: "posHome", component: MerchantHome },
        { path: "pos", component: MerchantPOS },
        {
          path: "layout-editor",
          component: LayoutEditor,
          meta: { roles: ["ROLE_OWNER"] },
        },
        {
          path: "employees",
          component: Employee,
          meta: { roles: ["ROLE_OWNER"] },
        },
        {
          path: "products",
          component: MerchantProducts,
          meta: { roles: ["ROLE_OWNER"] },
        },
        {
          path: "products-category",
          component: MerchantProductCategory,
          meta: { roles: ["ROLE_OWNER"] },
        },
        {
          path: "analytics",
          component: Analytics,
          meta: { roles: ["ROLE_OWNER"] },
        },
        { path: "orders", component: MerchantOrders },
        { path: "qr-codes", component: QrCodes },
        {
          path: "setting",
          component: MerchantSettings,
          meta: { roles: ["ROLE_OWNER"] },
        },
        {
          path: "store-setting",
          component: MerchantStoreSetting,
          meta: { roles: ["ROLE_OWNER"] },
        },
        { path: "reservations", component: MerchantReservation },
      ],
    },

    // ---- Admin (獨立 Layout) ----
    {
      path: "/admin",
      component: AdminLayout,
      meta: { categories: ["ADMIN"] },
      children: [
        { path: "", component: AdminDashboard },
        { path: "rbac", component: AdminRbac },
        { path: "users", component: AdminUsers },
        { path: "staff", component: Employee },
        { path: "roles", component: AdminRoles },
        { path: "permissions", component: AdminPermissions },
        { path: "store", component: StoreSettings },
      ],
    },

    // ---- 特殊頁面 ----
    { path: "/403", component: Forbidden },
    { path: "/invalid-qr", component: InvalidQr },
    { path: "/store-disabled", component: StoreDisabled },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

// ---- 全域守衛 ----
router.beforeEach(async (to, from, next) => {
  const session = useSessionStore();
  const storeStatus = useStoreStatusStore();

  // 如果還沒檢查過 → 先 refresh
  if (storeStatus.isActive === null) {
    await storeStatus.refreshStatus();
  }

  // 先檢查 groupId 的頁面 (點餐、加點)
  if (
    to.path.includes("/add-order") ||
    (to.path.includes("/menu") && to.query.groupId)
  ) {
    const groupId = to.query.groupId;
    if (groupId) {
      try {
        await api.get(`/qr/verify/${groupId}`);
      } catch (err) {
        if (err.response?.status === 404) {
          // QR 無效 → 直接導到錯誤頁
          return next("/invalid-qr");
        }
      }
    } else {
      // 有帶 groupId 但值是空的 → 當成無效
      return next("/invalid-qr");
    }
  }

  // 無限制 → 直接放行
  if (!to.meta.roles && !to.meta.categories) {
    return next();
  }

  // 商店停用 → 限制 USER、STORE 區域
  if (storeStatus.isActive === false) {
    if (
      to.meta.categories?.includes("USER") ||
      to.meta.categories?.includes("STORE")
    ) {
      if (!session.isLoggedIn) {
        return next("/login"); // 未登入 → 先去登入
      }
      if (!session.isAdmin()) {
        return next("/store-disabled"); // 不是 Admin → 商店停用頁
      }
    }
  }

  // 沒登入 → 轉登入頁
  if (!session.isLoggedIn) {
    return next("/login");
  }

  // Admin → 擁有所有權限
  if (session.isAdmin()) {
    return next();
  }

  // roles 限制
  if (to.meta.roles) {
    const ok = to.meta.roles.some((role) => session.hasRole(role));
    return ok ? next() : next("/403");
  }

  // categories 限制
  if (to.meta.categories) {
    if (to.meta.categories.includes("STORE") && session.isStore())
      return next();
    if (to.meta.categories.includes("USER") && session.isUser()) return next();
    return next("/403");
  }

  return next("/403");
});

export default router;
