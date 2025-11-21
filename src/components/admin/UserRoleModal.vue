<template>
    <div class="modal-backdrop fade show"></div>
    <div class="modal d-block" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">修改角色 - {{ user.email }}</h5>
                    <button type="button" class="btn-close" @click="$emit('close')"></button>
                </div>
                <div class="modal-body">
                    <div v-if="loading" class="text-muted">載入中...</div>
                    <div v-else>
                        <div v-for="role in roles" :key="role.id" class="form-check">
                            <input class="form-check-input" type="checkbox" :id="role.code" v-model="selectedRoles"
                                :value="role.code" />
                            <label class="form-check-label" :for="role.code">
                                {{ role.name }} ({{ role.code }})
                            </label>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" @click="$emit('close')">取消</button>
                    <button class="btn btn-primary" @click="save">儲存</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "@/plugins/axios";

const props = defineProps({ user: Object });
const emit = defineEmits(["close", "updated"]);

const roles = ref([]);
const selectedRoles = ref([]);
const loading = ref(true);

onMounted(async () => {
    try {
        // 撈所有已啟用的角色
        const res = await api.get("/admin/roles/active");
        roles.value = res.data;

        // 撈使用者目前的角色
        const userRes = await api.get(`/admin/users/${props.user.id}/roles`);
        selectedRoles.value = userRes.data;
    } finally {
        loading.value = false;
    }
});

async function save() {
    try {
        await api.put(`/admin/users/${props.user.id}/roles`, selectedRoles.value);
        Swal.fire("成功", "角色已更新", "success");
        emit("updated");
        emit("close");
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
