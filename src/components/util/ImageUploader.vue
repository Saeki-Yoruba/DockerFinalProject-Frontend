<template>
  <div class="preview-wrap border rounded p-2 text-center position-relative" :class="{ dragover: isDragOver }"
    @dragenter.prevent="isDragOver = true" @dragover.prevent="isDragOver = true" @dragleave.prevent="isDragOver = false"
    @drop.prevent="onDrop">
    <!-- 預覽圖片：只有 base64 或 placeholder -->
    <img :src="displaySrc" alt="" class="preview-img" :style="{ height: `${height}px` }" @error="onImgError" />

    <!-- Hover Overlay -->
    <div class="overlay d-flex flex-column align-items-center justify-content-center gap-2">
      <button type="button" class="btn btn-outline-light btn-sm" @click="pickFile">
        選擇檔案
      </button>
      <div class="small text-light-50">或拖放圖片到此</div>

      <div v-if="fileName" class="badge bg-secondary">{{ fileName }}</div>

      <div class="d-flex gap-2 mt-1">
        <button type="button" class="btn btn-outline-warning btn-sm" :disabled="!fileName" @click="clearPicked">
          清除
        </button>
      </div>
    </div>

    <!-- 隱藏檔案 input -->
    <input ref="fileInput" type="file" accept="image/*" class="d-none" @change="onFileChange" />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  preview: { type: String, default: "" },
  height: { type: Number, default: 240 },
});
const emit = defineEmits(["update:preview", "selected", "clear"]);

const height = computed(() => props.height);
const fileInput = ref(null);
const isDragOver = ref(false);
const fileName = ref("");

const placeholder =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="480">
    <rect width="100%" height="100%" fill="#1f2937"/>
    <text x="50%" y="50%" fill="#94a3b8" font-size="20" text-anchor="middle" dominant-baseline="middle">無預覽</text>
  </svg>`);

const displaySrc = computed(() => {
  if (!props.preview) return placeholder;
  if (
    props.preview.startsWith("http") ||
    props.preview.startsWith("/") ||
    props.preview.startsWith("data:")
  ) {
    return props.preview;
  }
  return "/" + props.preview;
});

function pickFile() {
  if (fileInput.value) fileInput.value.click();
}

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 裁切圖片為正方形
function cropToSquare(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      const size = Math.min(img.width, img.height);
      canvas.width = size;
      canvas.height = size;

      const startX = (img.width - size) / 2;
      const startY = (img.height - size) / 2;

      ctx.drawImage(img, startX, startY, size, size, 0, 0, size, size);

      const croppedDataUrl = canvas.toDataURL("image/jpeg", 0.9);
      resolve(croppedDataUrl);
    };
    img.src = dataUrl;
  });
}

async function handleFile(file) {
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) return;

  fileName.value = file.name;
  const dataUrl = await readAsDataURL(file);
  const croppedDataUrl = await cropToSquare(dataUrl);

  emit("update:preview", croppedDataUrl); // 直接更新 base64
  emit("selected", { file, dataUrl: croppedDataUrl });
}

function onFileChange(e) {
  const input = e.target;
  const file = input && input.files ? input.files[0] : null;
  handleFile(file);
}

function onDrop(e) {
  isDragOver.value = false;
  const file =
    e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files[0] : null;
  handleFile(file);
}

function clearPicked() {
  fileName.value = "";
  emit("update:preview", "");
  emit("clear");
  if (fileInput.value) fileInput.value.value = "";
}

function onImgError(e) {
  if (e && e.target) e.target.src = placeholder;
}
</script>

<style scoped>
.preview-wrap {
  min-height: unset;
  overflow: hidden;
}

.preview-wrap.dragover {
  outline: 2px dashed #3b82f6;
  outline-offset: -6px;
}

.preview-img {
  width: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.preview-wrap .overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom,
      rgba(0, 0, 0, 0.35),
      rgba(0, 0, 0, 0.6));
  opacity: 0;
  transition: opacity 0.15s ease-in-out;
}

.preview-wrap:hover .overlay {
  opacity: 1;
}
</style>
