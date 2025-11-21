<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import { Modal } from "bootstrap";
import api from "@/plugins/axios";
import { useSessionStore } from "@/stores/sessionStore";
import { useToast } from "vue-toastification";

const props = defineProps({
  item: { type: Object, default: () => ({}) },
  show: { type: Boolean, default: false },
  mode: { type: String, default: "add" }, // "add" | "edit"
});
const emit = defineEmits(["close", "updated"]);

const session = useSessionStore();
const toast = useToast();

const modalRef = ref(null);
let modalInstance = null;

const quantity = ref(1);
const note = ref("");

onMounted(async () => {
  await nextTick();
  if (modalRef.value) modalInstance = new Modal(modalRef.value);
  window.addEventListener("resize", syncHeaderClosePosition);
});
onBeforeUnmount(() => {
  window.removeEventListener("resize", syncHeaderClosePosition);
});

watch(
  () => props.show,
  async (val) => {
    if (!modalInstance) {
      await nextTick();
      if (modalRef.value && !modalInstance) {
        modalInstance = new Modal(modalRef.value);
      }
    }
    if (!modalInstance) return;
    if (val) {
      quantity.value = Number(props.item?.quantity ?? 1) || 1;
      note.value = props.item?.note ?? "";
      modalInstance.show();
    } else {
      modalInstance.hide();
    }
  },
  { immediate: true }
);

watch(
  () => props.item,
  (it) => {
    if (!props.show) return;
    quantity.value = Number(it?.quantity ?? 1) || 1;
    note.value = it?.note ?? "";
  }
);

const close = () => emit("close");

// 新增
const addToCart = async () => {
  try {
    const { data } = await api.post(
      `/customer/order/${session.groupId}/cart/items`,
      {
        productId: props.item.id,
        quantity: quantity.value,
        note: note.value,
      },
      {
        params: {
          userType: session.isGuest ? "TEMP" : "REGISTERED",
          userId: session.isGuest ? session.tempUserId : session.user?.id,
        },
      }
    );
    if (data.success === "true" || data.success === true) {
      toast.success(data.message || "已加入購物車");
      emit("updated"); // 通知父層刷新
      close();
    } else {
      toast.error(data.message || "加入購物車失敗");
    }
  } catch (err) {
    console.error("❌ 新增失敗:", err);
    toast.error("伺服器錯誤，請稍後再試");
  }
};

// 修改
const updateCart = async () => {
  try {
    const { data } = await api.put(
      `/customer/order/${session.groupId}/cart/items/${props.item.productId}`,
      {
        quantity: quantity.value,
        note: note.value,
      },
      {
        params: {
          userType: session.isGuest ? "TEMP" : "REGISTERED",
          userId: session.isGuest ? session.tempUserId : session.user?.id,
        },
      }
    );
    if (data.success === "true" || data.success === true) {
      toast.success(data.message || "已更新購物車項目");
      emit("updated"); // 通知父層刷新
      close();
    } else {
      toast.error(data.message || "更新失敗");
    }
  } catch (err) {
    console.error("❌ 更新失敗:", err);
    toast.error("只能更新自己的訂單");
  }
};

const increase = () => {
  quantity.value++;
};
const decrease = () => {
  if (quantity.value > 1) quantity.value--;
};

function syncHeaderClosePosition() {}
</script>

<template>
  <div class="modal fade" tabindex="-1" ref="modalRef">
    <div class="modal-dialog modal-lg modal-dialog-centered">
      <div class="modal-content overflow-hidden">
        <!-- 關閉按鈕 -->
        <div class="modal-header border-0">
          <button
            type="button"
            class="btn-close"
            @click="close"
            aria-label="Close"
          ></button>
        </div>

        <div class="modal-body pt-0">
          <!-- 桌機：左圖右文 -->
          <div class="d-none d-md-flex flex-row align-items-start gap-4">
            <!-- 左圖 -->
            <div v-if="item?.image" class="image-col">
              <div class="square-img-wrapper rounded shadow-sm">
                <img
                  :src="item.image"
                  class="card-img-top fixed-img"
                  :alt="item.name"
                  @error="(e) => (e.target.src = '/images/no-image.png')"
                />
              </div>
            </div>

            <!-- 右文 -->
            <div class="flex-grow-1 content-col">
              <h5 class="modal-title mb-1">{{ item?.name }}</h5>
              <div class="text-muted fw-semibold mb-2" v-if="item?.price">
                NT$ {{ item.price }}
              </div>
              <p class="text-secondary small mb-3" v-if="item?.description">
                {{ item.description }}
              </p>

              <!-- 數量 -->
              <div class="mb-3">
                <label class="form-label d-block">數量</label>
                <div class="input-group" style="max-width: 220px">
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="decrease"
                  >
                    −
                  </button>
                  <span class="form-control text-center bg-white">{{
                    quantity
                  }}</span>
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="increase"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <!-- 備註 -->
              <div class="mb-4">
                <label class="form-label">備註</label>
                <textarea
                  class="form-control"
                  v-model="note"
                  rows="3"
                  placeholder="例如：去冰、少糖、不要香菜…"
                ></textarea>
              </div>

              <!-- 按鈕區 -->
              <div class="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="close"
                >
                  取消
                </button>
                <button
                  v-if="mode === 'add'"
                  type="button"
                  class="btn btn-primary"
                  @click="addToCart"
                >
                  <i class="fa-solid fa-cart-plus me-1"></i> 加入購物車
                </button>
                <button
                  v-else-if="mode === 'edit'"
                  type="button"
                  class="btn btn-success"
                  @click="updateCart"
                >
                  <i class="fa-solid fa-pen-to-square me-1"></i> 儲存修改
                </button>
              </div>
            </div>
          </div>

          <!-- 手機：上圖下文 -->
          <div class="d-flex d-md-none flex-column">
            <!-- Header 圖 -->
            <div
              v-if="item?.image"
              class="image-header"
              :style="{ backgroundImage: `url(${item.image})` }"
            ></div>

            <div class="content-col-mobile">
              <h5 class="modal-title mb-1">{{ item?.name }}</h5>
              <div class="text-muted fw-semibold mb-2" v-if="item?.price">
                NT$ {{ item.price }}
              </div>
              <p class="text-secondary small mb-3" v-if="item?.description">
                {{ item.description }}
              </p>

              <!-- 數量 -->
              <div class="mb-3">
                <label class="form-label d-block">數量</label>
                <div class="input-group" style="max-width: 220px">
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="decrease"
                  >
                    −
                  </button>
                  <span class="form-control text-center bg-white">{{
                    quantity
                  }}</span>
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="increase"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <!-- 備註 -->
              <div class="mb-3">
                <label class="form-label">備註</label>
                <textarea
                  class="form-control"
                  v-model="note"
                  rows="3"
                  placeholder="例如：去冰、少糖、不要香菜…"
                ></textarea>
              </div>

              <!-- 按鈕區 -->
              <div class="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="close"
                >
                  取消
                </button>
                <button
                  v-if="mode === 'add'"
                  type="button"
                  class="btn btn-primary"
                  @click="addToCart"
                >
                  <i class="fa-solid fa-cart-plus me-1"></i> 加入購物車
                </button>
                <button
                  v-else-if="mode === 'edit'"
                  type="button"
                  class="btn btn-success"
                  @click="updateCart"
                >
                  <i class="fa-solid fa-pen-to-square me-1"></i> 儲存修改
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ---- 桌機圖塊 ---- */
.square-img-wrapper {
  aspect-ratio: 1 / 1;
  width: 100%;
  max-width: 300px;
  overflow: hidden;
  background: #f7f7f7;
}

.square-img-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ---- 手機 Header 圖 ---- */
.image-header {
  width: 100%;
  height: 200px;
  /* 你要的固定高度 */
  background-size: cover;
  /* 填滿 */
  background-position: center;
  /* 避免白邊，由 modal-content 的圓角控制 */
}

.modal-content {
  overflow: hidden;
}

/* 關閉鈕浮在圖上（僅手機） */
@media (max-width: 767.98px) {
  .modal-body {
    padding: 0;
  }

  .modal-header {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 5;
    padding: 0.5rem;
  }

  .btn-close {
    filter: invert(1) grayscale(100%) brightness(200%);
  }

  .content-col-mobile {
    padding: 0.75rem 1rem 1.25rem;
  }
}

/* 桌機右側內距微調 */
@media (min-width: 768px) {
  .content-col {
    padding-right: 0.25rem;
  }
}
</style>
