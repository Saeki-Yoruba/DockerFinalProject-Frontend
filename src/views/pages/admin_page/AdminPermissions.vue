<template>
  <div class="container my-4">
    <h2 class="mb-3"><i class="fa fa-key me-2"></i>權限管理</h2>

    <!-- Tab 切換 -->
    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <button
          class="nav-link"
          :class="{ active: activeTab === 'permissions' }"
          @click="activeTab = 'permissions'"
        >
          權限清單
        </button>
      </li>
      <li class="nav-item">
        <button
          class="nav-link"
          :class="{ active: activeTab === 'groups' }"
          @click="activeTab = 'groups'"
        >
          群組管理
        </button>
      </li>
    </ul>

    <!-- 權限 -->
    <PermissionList v-if="activeTab === 'permissions'" />

    <!-- 群組 -->
    <PermissionGroup v-if="activeTab === 'groups'" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import PermissionList from "@/components/admin/PermissionList.vue";
import PermissionGroup from "@/components/admin/PermissionGroup.vue";

const activeTab = ref("permissions");
</script>
