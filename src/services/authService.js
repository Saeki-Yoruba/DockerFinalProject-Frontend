import api from "@/plugins/axios"

export async function login(account, password) {
  const res = await api.post("/auth/login", {
    username: account,
    password: password
  })
  return res.data
}