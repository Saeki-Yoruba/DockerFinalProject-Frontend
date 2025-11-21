import { defineStore } from "pinia"
import { login } from "@/services/authService"

export const useUserStore = defineStore("userStore", {
  state: () => ({
    token: null,
    email: null,
    nickname: null,
    avatar: null,
    point: 0,
    roles: []
  }),
  actions: {
    async login(username, password) {
      try {
        const data = await login(username, password)
        this.token = data.token
        this.email = data.email
        this.nickname = data.nickname
        this.avatar = data.avatar
        this.point = data.point
        this.roles = data.roles

        // 把 Token 存在 localStorage，刷新後不會消失
        localStorage.setItem("token", this.token)
      } catch (err) {
        throw new Error("登入失敗：" + (err.response?.data?.message || err.message))
      }
    },
    logout() {
      this.$reset()
      localStorage.removeItem("token")
    }
  }
})