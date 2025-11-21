import { defineStore } from 'pinia'

export const useStoreStatusStore = defineStore('storeStatus', {
  state: () => ({
    isActive: null, // null = 尚未檢查, true/false = 結果
  }),
  actions: {
    async refreshStatus() {
      try {
        const res = await fetch('/api/store/status')
        const data = await res.json()
        this.isActive = data.isActive
      } catch (err) {
        this.isActive = false
      }
    },
  },
})
