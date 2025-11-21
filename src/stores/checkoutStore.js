import { defineStore } from "pinia"

export const useCheckoutStore = defineStore("checkout", {
  state: () => ({
    group: null, // 群組訂單資料
  }),
  actions: {
    setGroup(data) {
      this.group = data
    },
    clear() {
      this.group = null
    },
  },
})