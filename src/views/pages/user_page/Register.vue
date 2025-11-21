<script setup>
import { ref } from "vue";
import RegisterStep1 from "@/components/auth/RegisterStep1.vue";
import RegisterStep2 from "@/components/auth/RegisterStep2.vue";

const currentStep = ref(1);
const registeredEmail = ref("");

function handleSuccess(form) {
  registeredEmail.value = form.email;
  currentStep.value = 2; // 切到 Step2
}
</script>

<template>
  <main class="flex-fill py-4">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-7">
          <!-- Stepper -->
          <div class="d-flex align-items-center gap-2 mb-4">
            <span
              :class="[
                'step-badge',
                currentStep === 1
                  ? 'is-active'
                  : currentStep > 1
                    ? 'is-done'
                    : '',
              ]"
              >1</span
            >
            <div class="step-line"></div>
            <span :class="['step-badge', currentStep === 2 ? 'is-active' : '']"
              >2</span
            >
          </div>

          <!-- Step1 -->
          <RegisterStep1 v-if="currentStep === 1" @success="handleSuccess" />

          <!-- Step2 -->
          <RegisterStep2 v-if="currentStep === 2" :email="registeredEmail" />
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.step-badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.step-line {
  flex: 1;
  height: 2px;
  background: rgba(0, 0, 0, 0.1);
}

.is-active {
  background: #0d6efd;
  color: #fff;
}

.is-done {
  background: #198754;
  color: #fff;
}
</style>
