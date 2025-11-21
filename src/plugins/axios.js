import axios from "axios"
import { useSessionStore } from "@/stores/sessionStore"

const api = axios.create({
  baseURL: "/api", // 交給 Vite proxy 轉發到後端
})

api.interceptors.request.use((config) => {
  // 這裡動態取 store，避免初始化問題
  const session = useSessionStore()
  if (session?.user?.token) {
    config.headers.Authorization = `Bearer ${session.user.token}`
  } else {
  }
  return config
})

export default api