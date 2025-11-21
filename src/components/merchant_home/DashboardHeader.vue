<template>
    <header class="topbar d-flex align-items-center justify-content-between mb-4">
        <div>
            <h1 class="h4 mb-1">後台系統首頁</h1>
            <div class="small text-secondary">歡迎使用商家後台</div>
        </div>

        <div class="d-flex align-items-center gap-2">
            <!-- ADMIN 才能看到 -->
            <button v-if="session.user?.roles?.includes('ROLE_ADMIN')" @click="$emit('go-admin')"
                class="btn btn-outline-danger btn-sm">
                <i class="fa fa-user-shield me-1"></i> 權限控制
            </button>

            <!-- 一般 USER 才能看到 -->
            <button v-if="session.user?.roles?.includes('ROLE_USER')" @click="$emit('go-member')"
                class="btn btn-outline-primary btn-sm">
                <i class="fa fa-user me-1"></i> 會員功能
            </button>

            <!-- 原本右邊的小字 -->
            <div class="d-none d-md-block small text-secondary">
                <i class="fa fa-shield-alt me-1"></i>僅內部使用
            </div>
        </div>
    </header>
</template>

<script setup>
defineProps({
    session: { type: Object, required: true }
});
defineEmits(["go-admin", "go-member"]);
</script>
