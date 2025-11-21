<template>
  <main class="flex-grow-1 p-4 merchant-dark">
    <div class="container-fluid">
      <h2 class="mb-4 d-flex align-items-center text-light">
        <i class="fa fa-store me-2 text-primary"></i> 店家設定
      </h2>

      <!-- 載入中 -->
      <div v-if="loading" class="text-muted">
        <i class="fa fa-spinner fa-spin me-2"></i> 載入中...
      </div>

      <form v-else @submit.prevent="save" class="row g-4 animate__animated animate__fadeIn">
        <!-- 左半：文字設定 -->
        <div class="col-md-5">
          <div class="mb-3">
            <label class="form-label text-light fw-bold">店名</label>
            <input v-model.trim="form.name" type="text" class="form-control bg-dark text-light border-secondary"
              required />
          </div>
          <div class="mb-3">
            <label class="form-label text-light fw-bold">電話</label>
            <input v-model.trim="form.phone" type="text" class="form-control bg-dark text-light border-secondary" />
          </div>
          <div class="mb-3">
            <label class="form-label text-light fw-bold">地址</label>
            <input v-model.trim="form.address" type="text" class="form-control bg-dark text-light border-secondary" />
          </div>
          <div class="mb-3">
            <label class="form-label text-light fw-bold">簡介</label>
            <textarea v-model.trim="form.description" rows="3"
              class="form-control bg-dark text-light border-secondary"></textarea>
          </div>
          <div class="mb-3">
            <label class="form-label text-light fw-bold">歡迎訊息</label>
            <input v-model.trim="form.welcomeMessage" type="text"
              class="form-control bg-dark text-light border-secondary" />
          </div>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label text-light fw-bold">
                點數兌換比率 (每幾元=1點)
              </label>
              <input v-model.number="form.pointsPerCurrency" type="number" min="1"
                class="form-control bg-dark text-light border-secondary" />
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label text-light fw-bold">
                點數換算幣值 (每點=?元)
              </label>
              <input v-model.number="form.currencyPerPoint" type="number" step="0.01" min="0.01"
                class="form-control bg-dark text-light border-secondary" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary">
            <i class="fa fa-save me-2"></i> 儲存設定
          </button>
        </div>

        <!-- 中間分隔線 -->
        <div class="col-md-1 d-none d-md-flex justify-content-center">
          <div class="vr bg-secondary opacity-50"></div>
        </div>

        <!-- 右半：圖片設定 -->
        <div class="col-md-5">
          <div v-for="field in imageFields" :key="field.key" class="mb-3 animate__animated animate__fadeInRight">
            <label class="form-label fw-bold text-light">{{
              field.label
            }}</label>

            <img :src="form[field.key]" :alt="field.label" class="img-fluid rounded border d-block mb-2 bg-dark"
              style="max-height: 200px; object-fit: contain" />

            <div class="file-upload">
              <input type="file" :id="`upload-${field.key}`" class="file-input"
                @change="onFileChange($event, field.key)" />
              <label :for="`upload-${field.key}`" class="btn btn-outline-light w-100">
                <i class="fa fa-upload me-2"></i> 選擇檔案
              </label>
            </div>
          </div>
        </div>
      </form>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { DarkSwal } from "@/plugins/swal";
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

// 上傳圖片
function onFileChange(event, field) {
  const file = event.target.files[0];
  if (file) {
    form.value[field] = URL.createObjectURL(file); // 預覽用
  }
}

// 儲存修改
async function save() {
  try {
    await api.put("/store", form.value);
    DarkSwal.fire("成功", "店家設定已更新！", "success");
  } catch (err) {
    if (err.response && err.response.data) {
      const errData = err.response.data;
      DarkSwal.fire({
        icon: "error",
        title: `${errData.error} (${errData.status})`,
        text: errData.message || "更新失敗",
      });
    } else {
      DarkSwal.fire("錯誤", "無法連線到伺服器", "error");
    }
  }
}
</script>

<style scoped>
.merchant-dark {
  background: #111827;
  /* 深色背景 */
  color: #e5e7eb;
  /* 預設字體淺灰 */
  min-height: 100vh;
}

.form-control,
textarea {
  background-color: #1f2937 !important;
  color: #e5e7eb !important;
  border: 1px solid #374151 !important;
}

.form-control:focus {
  border-color: #3b82f6;
  box-shadow: none;
}

.file-input {
  display: none;
  /* 隱藏原生 file input */
}

.file-upload label {
  cursor: pointer;
  text-align: center;
  background-color: #1f2937;
  /* 深灰背景 */
  border: 1px solid #374151;
  color: #e5e7eb;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  transition: background-color 0.2s ease;
}

.file-upload label:hover {
  background-color: #374151;
  /* hover 更深一點 */
}

label {
  color: #e5e7eb;
}

h2 {
  border-bottom: 1px solid #374151;
  padding-bottom: 0.5rem;
}
</style>
