<template>
  <div class="merchant-dark merchant-home">
    <div class="container-xxl page px-3 px-md-4 py-4">
      <!-- Header -->
      <DashboardHeader :session="session" @go-admin="goToAdmin" @go-member="goToMember" />

      <!-- KPI 摘要 -->
      <KpiCards />

      <!-- 快速入口 -->
      <QuickEntries :session="session" />

      <hr />

      <!-- 最新動態 / 今日 -->
      <div class="row g-3">
        <div class="col-12 col-lg-6">
          <ActivityList />
        </div>
        <div class="col-12 col-lg-6">
          <TodayCard />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { useSessionStore } from "@/stores/sessionStore";

import DashboardHeader from "@/components/merchant_home/DashboardHeader.vue";
import KpiCards from "@/components/merchant_home/KpiCards.vue";
import QuickEntries from "@/components/merchant_home/QuickEntries.vue";
import TodayCard from "@/components/merchant_home/TodayCard.vue";
import ActivityList from "@/components/merchant_home/ActivityList.vue";

const session = useSessionStore();
const router = useRouter();

function goToAdmin() {
  router.push("/admin");
}
function goToMember() {
  router.push("/member");
}
</script>

<style scoped>
.page {
  max-width: 1600px;
}
</style>
