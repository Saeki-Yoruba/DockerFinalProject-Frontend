import { defineStore } from "pinia"
import { ref } from "vue"

export const useSessionStore = defineStore("session", () => {
  const isGuest = ref(false)
  const guestName = ref("")
  const isLoggedIn = ref(false)
  const user = ref({ roles: [] })
  const groupId = ref("")
  const showChooser = ref(true)

  // 新增：匿名用戶的 id
  const tempUserId = ref("")

  function setGuest(name) {
    isGuest.value = true
    guestName.value = name
    isLoggedIn.value = false
    persist()
  }

  // 設定匿名用戶完整資訊
  function setTempUser(temp) {
    isGuest.value = true
    guestName.value = temp.nickname
    tempUserId.value = temp.id
    isLoggedIn.value = false
    groupId.value = temp.orderGroupId
    persist()
  }

  function setUser(u) {
    user.value = {
      id: u.id,
      email: u.email,
      nickname: u.nickname,
      avatar: u.avatar,
      point: u.point,
      roles: u.roles || [],
      roleCategories: u.roleCategories || [],
      token: u.token,
    }
    isLoggedIn.value = true
    isGuest.value = false
    persist()
  }

  function login(u) {
    setUser(u)
  }

  function logout() {
    isGuest.value = false
    guestName.value = ""
    tempUserId.value = ""
    isLoggedIn.value = false
    user.value = { roles: [] }
    groupId.value = ""
    showChooser.value = true
    sessionStorage.removeItem("session")
  }

  function setGroup(id) {
    groupId.value = id
    persist()
  }

  function hideChooser() {
    showChooser.value = false
  }

  function persist() {
    const state = {
      isGuest: isGuest.value,
      guestName: guestName.value,
      tempUserId: tempUserId.value,
      isLoggedIn: isLoggedIn.value,
      user: user.value,
      groupId: groupId.value,
    }
    sessionStorage.setItem("session", JSON.stringify(state))
  }

  function restore() {
    const raw = sessionStorage.getItem("session")
    if (!raw) return
    try {
      const state = JSON.parse(raw)
      isGuest.value = state.isGuest || false
      guestName.value = state.guestName || ""
      tempUserId.value = state.tempUserId || ""
      isLoggedIn.value = state.isLoggedIn || false
      user.value = state.user || { roles: [] }
      groupId.value = state.groupId || ""
    } catch (e) {
      console.error("session restore failed", e)
    }
  }

  function isAdmin() {
    return user.value?.roleCategories?.includes("ADMIN")
  }
  function isStore() {
    return user.value?.roleCategories?.includes("STORE")
  }
  function isUser() {
    return user.value?.roleCategories?.includes("USER")
  }
  function hasRole(role) {
    return user.value?.roles?.includes(role)
  }

  return {
    isGuest,
    guestName,
    isLoggedIn,
    user,
    groupId,
    showChooser,
    tempUserId,
    setGuest,
    setTempUser,
    setUser,
    login,
    logout,
    setGroup,
    hideChooser,
    restore,
    isAdmin,
    isStore,
    isUser,
    hasRole,
  }
})
