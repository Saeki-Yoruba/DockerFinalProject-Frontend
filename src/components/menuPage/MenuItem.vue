<template>
  <div class="card h-100 shadow-sm animate__animated animate__fadeIn">
    <!-- 固定高度 + object-fit -->
    <img
      :src="item.image"
      class="card-img-top fixed-img"
      :alt="item.name"
      @error="(e) => (e.target.src = '/images/no-image.png')"
    />

    <div class="card-body d-flex flex-column">
      <h5 class="card-title">{{ item.name }}</h5>
      <p class="card-text flex-grow-1 text-muted small">
        {{ item.description }}
      </p>
      <div class="d-flex justify-content-between align-items-center mt-2">
        <span class="fw-bold text-primary">NT$ {{ item.price }}</span>
        <button
          v-if="canOrder == true"
          class="btn btn-sm btn-success"
          @click="handleAdd"
        >
          <i class="fa-solid fa-cart-plus me-1"></i> 加入購物車
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  canOrder: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["add-to-cart"]);

const handleAdd = () => {
  emit("add-to-cart", props.item);
};
</script>

<style scoped>
.fixed-img {
  height: 200px;
  object-fit: cover;
}
</style>
