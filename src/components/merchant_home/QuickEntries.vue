<template>
    <section class="mb-4">
        <div class="section-header d-flex align-items-center justify-content-between">
            <div class="fw-semibold">快速入口</div>
        </div>

        <div class="row g-3 row-cols-1 row-cols-sm-2 row-cols-lg-3">
            <!-- 員工 & 店主 (共用入口) -->
            <div class="col" v-for="item in staffEntries" :key="item.to" v-if="isStaffOrOwnerOrAdmin">
                <RouterLink :to="item.to" class="tile card bg-panel text-light text-decoration-none h-100">
                    <div class="card-body d-flex align-items-center gap-3">
                        <div class="tile-icon rounded-3 d-flex align-items-center justify-content-center">
                            <i :class="item.icon"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-bold mb-1">{{ item.title }}</div>
                            <div class="small text-secondary">{{ item.desc }}</div>
                        </div>
                        <i class="fa fa-angle-right text-secondary"></i>
                    </div>
                </RouterLink>
            </div>

            <!-- 只有店主 (或 Admin) -->
            <div class="col" v-for="item in ownerEntries" :key="item.to" v-if="isOwnerOrAdmin">
                <RouterLink :to="item.to" class="tile card bg-panel text-light text-decoration-none h-100">
                    <div class="card-body d-flex align-items-center gap-3">
                        <div class="tile-icon rounded-3 d-flex align-items-center justify-content-center">
                            <i :class="item.icon"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="fw-bold mb-1">{{ item.title }}</div>
                            <div class="small text-secondary">{{ item.desc }}</div>
                        </div>
                        <i class="fa fa-angle-right text-secondary"></i>
                    </div>
                </RouterLink>
            </div>
        </div>
    </section>
</template>

<script setup>
import { RouterLink } from "vue-router";

const props = defineProps({
    session: { type: Object, required: true }
});

// 判斷函數
const isOwner = () => props.session.user?.roles?.includes("ROLE_OWNER") || false;
const isStaff = () => props.session.user?.roles?.includes("ROLE_STAFF") || false;
const isAdmin = () => props.session.isAdmin?.() || false;

const isOwnerOrAdmin = isOwner() || isAdmin();
const isStaffOrOwnerOrAdmin = isStaff() || isOwner() || isAdmin();

// entries (可依需要傳 props)
const staffEntries = [
    { to: "/merchant/pos", title: "POS", desc: "桌位管理", icon: "fa fa-cash-register fa-lg" },
    { to: "/merchant/orders", title: "訂單管理", desc: "現時段桌位、收款與狀態", icon: "fa fa-receipt fa-lg" },
    { to: "/merchant/reservations", title: "預約管理", desc: "建立 / 編輯 / 報到 / 完成", icon: "fa fa-calendar-check fa-lg" },
    { to: "/merchant/qr-codes", title: "QR 碼管理", desc: "產生群組 QR 碼 / 管理桌號", icon: "fa fa-qrcode fa-lg" },
];

const ownerEntries = [
    { to: "/merchant/employees", title: "員工管理", desc: "新增/停用/角色與權限", icon: "fa fa-users-cog fa-lg" },
    { to: "/merchant/setting", title: "營時管理", desc: "變更公休 / 營業時間", icon: "fa fa-clock fa-lg" },
    { to: "/merchant/products", title: "商品管理", desc: "商品 CRUD、圖片與分類", icon: "fa fa-box fa-lg" },
    { to: "/merchant/products-category", title: "商品種類管理", desc: "新增 / 修改 / 停啟用", icon: "fa fa-table-list fa-lg" },
    { to: "/merchant/store-setting", title: "商店設定", desc: "商店資訊、圖片與描述", icon: "fa fa-cog fa-lg" },
];
</script>

<style scoped>
.bg-panel {
    background: #111827;
    border: 1px solid #1f2937;
}

.section-header {
    padding: 0.5rem 0 1rem 0;
    color: #cbd5e1;
    border-bottom: 1px dashed #1f2937;
    margin-bottom: 1rem;
}

.tile {
    transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
    border-radius: 12px;
}

.tile:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    border-color: #334155;
}

.tile-icon {
    width: 48px;
    height: 48px;
    background: #0b1220;
    border: 1px solid #1f2937;
    color: #93c5fd;
}
</style>
