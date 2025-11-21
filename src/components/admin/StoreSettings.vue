<template>
  <main class="flex-grow-1 p-4 bg-light">
    <div class="container">
      <h2 class="mb-4 d-flex align-items-center">
        <i class="fa fa-store me-2"></i> 店家設定
      </h2>

      <!-- 載入中 -->
      <div v-if="loading" class="text-muted">
        <i class="fa fa-spinner fa-spin me-2"></i> 載入中...
      </div>

      <!-- 表單 -->
      <form
        v-else
        @submit.prevent="save"
        class="row g-4 animate__animated animate__fadeIn"
      >
        <!-- 左半：文字設定 -->
        <div class="col-md-7">
          <div class="mb-3">
            <label class="form-label fw-bold">店名</label>
            <input
              v-model.trim="form.name"
              type="text"
              class="form-control"
              required
            />
          </div>

          <div class="mb-3">
            <label class="form-label fw-bold">電話</label>
            <input v-model.trim="form.phone" type="text" class="form-control" />
          </div>

          <div class="mb-3">
            <label class="form-label fw-bold">地址</label>
            <input
              v-model.trim="form.address"
              type="text"
              class="form-control"
            />
          </div>

          <div class="mb-3">
            <label class="form-label fw-bold">簡介</label>
            <textarea
              v-model.trim="form.description"
              rows="3"
              class="form-control"
            ></textarea>
          </div>

          <div class="mb-3">
            <label class="form-label fw-bold">歡迎訊息</label>
            <input
              v-model.trim="form.welcomeMessage"
              type="text"
              class="form-control"
            />
          </div>

          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label fw-bold"
                >點數兌換比率 (每幾元=1點)</label
              >
              <input
                v-model.number="form.pointsPerCurrency"
                type="number"
                min="1"
                class="form-control"
              />
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label fw-bold">點數換算幣值 (每點=?元)</label>
              <input
                v-model.number="form.currencyPerPoint"
                type="number"
                step="0.01"
                min="0.01"
                class="form-control"
              />
            </div>
          </div>

          <div class="form-check mb-3">
            <input
              v-model="form.isActive"
              type="checkbox"
              class="form-check-input"
              id="activeCheck"
            />
            <label for="activeCheck" class="form-check-label fw-bold"
              >啟用店家</label
            >
          </div>

          <button type="submit" class="btn btn-primary">
            <i class="fa fa-save me-2"></i> 儲存設定
          </button>
        </div>

        <!-- 右半：圖片設定 -->
        <div class="col-md-5">
          <div
            v-for="field in imageFields"
            :key="field.key"
            class="mb-3 animate__animated animate__fadeInRight"
          >
            <label class="form-label fw-bold">{{ field.label }}</label>
            <img
              :src="form[field.key]"
              :alt="field.label"
              class="img-fluid rounded border d-block mb-2"
              style="max-height: 200px; object-fit: contain"
            />
            <input
              type="file"
              class="form-control"
              @change="onFileChange($event, field.key)"
            />
          </div>
        </div>
      </form>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/plugins/axios";

const form = ref({});
const loading = ref(true);

// 右半圖片欄位定義
const imageFields = [
  { key: "logoUrl", label: "Logo" },
  { key: "bannerUrl", label: "Banner" },
  { key: "layoutUrl", label: "Layout" },
];

// 載入店家資料
onMounted(async () => {
  try {
    const res = await api.get("/store/manager");
    form.value = res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "載入失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  } finally {
    loading.value = false;
  }
});

// 假上傳圖片 (實際應該送到後端 API / S3)
function onFileChange(event, field) {
  const file = event.target.files[0];
  if (file) {
    form.value[field] = URL.createObjectURL(file); // 預覽用
  }
}

// 儲存修改
async function save() {
  // 根據啟用/停用狀態決定確認流程
  if (form.value.isActive) {
    // 啟用：二度確認
    const res = await Swal.fire({
      icon: "question",
      title: "確定要修改店家資料嗎？",
      showCancelButton: true,
      confirmButtonText: "是的",
      cancelButtonText: "取消",
    });
    if (!res.isConfirmed) return;
  } else {
    // 停用：三度確認
    const res1 = await Swal.fire({
      icon: "warning",
      title: "⚠️ 注意：您即將停用店家",
      text: "停用後用戶將無法使用點餐與訂位功能。",
      showCancelButton: true,
      confirmButtonText: "我了解，繼續",
      cancelButtonText: "取消",
    });
    if (!res1.isConfirmed) return;

    const res2 = await Swal.fire({
      icon: "error",
      title: "再次確認",
      text: "這將立即影響所有顧客，確定要停用？",
      showCancelButton: true,
      confirmButtonText: "是的，停用",
      cancelButtonText: "取消",
    });
    if (!res2.isConfirmed) return;

    // 額外輸入驗證，避免誤點
    const res3 = await Swal.fire({
      icon: "warning",
      title: "最後確認",
      input: "text",
      inputLabel: '請輸入 "停用" 以確認操作',
      inputPlaceholder: "輸入 停用",
      showCancelButton: true,
      confirmButtonText: "確定停用",
      cancelButtonText: "取消",
      inputValidator: (value) => {
        if (value !== "停用") {
          return "必須正確輸入「停用」才能繼續";
        }
      },
    });
    if (!res3.isConfirmed) return;
  }

  // ---- API 請求 ----
  try {
    await api.put("/store", form.value);
    Swal.fire("成功", "店家設定已更新！", "success");
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      Swal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "更新失敗",
      });
    } else {
      Swal.fire("錯誤", "無法連線到伺服器", "error");
    }
  }
}
</script>
