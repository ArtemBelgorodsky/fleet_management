import { defineStore } from "pinia"
import { ref, computed } from "vue"

export const useAuthStore = defineStore("auth", () => {
  const user = ref(null)
  const isAuthenticated = computed(() => !!user.value)

  // Mock пользователи
  const mockUsers = [
    {
      id: 1,
      username: "admin",
      password: "admin123",
      role: "admin",
      name: "Иванов Иван Иванович",
      email: "admin@stroybat.ru",
    },
    {
      id: 2,
      username: "driver",
      password: "driver123",
      role: "driver",
      name: "Петров Петр Петрович",
      email: "driver@stroybat.ru",
      licenseNumber: "ВУ 7712345678",
    },
  ]

  function login(username, password) {
    const foundUser = mockUsers.find((u) => u.username === username && u.password === password)

    if (foundUser) {
      const { password, ...userWithoutPassword } = foundUser
      user.value = userWithoutPassword
      localStorage.setItem("user", JSON.stringify(userWithoutPassword))
      return true
    }
    return false
  }

  function logout() {
    user.value = null
    localStorage.removeItem("user")
  }

  function checkAuth() {
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      user.value = JSON.parse(savedUser)
    }
  }

  return {
    user,
    isAuthenticated,
    login,
    logout,
    checkAuth,
  }
})
