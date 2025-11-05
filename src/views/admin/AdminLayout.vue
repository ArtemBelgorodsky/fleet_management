<template>
  <div class="d-flex vh-100">
    <!-- Sidebar -->
    <div class="sidebar bg-dark text-white">
      <div class="p-4 border-bottom border-secondary">
        <div class="d-flex align-items-center">
          <Truck :size="32" class="me-2" />
          <div>
            <h5 class="mb-0">ООО Стройбат</h5>
            <small class="text-white-50">Администратор</small>
          </div>
        </div>
      </div>

      <nav class="nav flex-column p-3">
        <router-link 
          to="/admin/dashboard" 
          class="nav-link text-white d-flex align-items-center py-3"
          active-class="active"
        >
          <LayoutDashboard :size="20" class="me-3" />
          Панель управления
        </router-link>
        <router-link 
          to="/admin/vehicles" 
          class="nav-link text-white d-flex align-items-center py-3"
          active-class="active"
        >
          <Truck :size="20" class="me-3" />
          Техника
        </router-link>
        <router-link 
          to="/admin/drivers" 
          class="nav-link text-white d-flex align-items-center py-3"
          active-class="active"
        >
          <Users :size="20" class="me-3" />
          Водители
        </router-link>
        <router-link 
          to="/admin/maintenance" 
          class="nav-link text-white d-flex align-items-center py-3"
          active-class="active"
        >
          <Wrench :size="20" class="me-3" />
          Техобслуживание
        </router-link>
        <router-link 
          to="/admin/reports" 
          class="nav-link text-white d-flex align-items-center py-3"
          active-class="active"
        >
          <BarChart3 :size="20" class="me-3" />
          Отчеты
        </router-link>
      </nav>

      <div class="mt-auto p-3 border-top border-secondary">
        <div class="d-flex align-items-center mb-2">
          <User :size="20" class="me-2" />
          <div class="small">
            <div class="fw-semibold">{{ authStore.user?.name }}</div>
            <div class="text-white-50">{{ authStore.user?.email }}</div>
          </div>
        </div>
        <button @click="handleLogout" class="btn btn-outline-light btn-sm w-100">
          <LogOut :size="16" class="me-1" />
          Выйти
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-grow-1 overflow-auto bg-light">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { 
  Truck, 
  LayoutDashboard, 
  Users, 
  Wrench, 
  BarChart3, 
  User, 
  LogOut 
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.sidebar {
  width: 280px;
  display: flex;
  flex-direction: column;
}

.nav-link {
  border-radius: 8px;
  transition: all 0.2s;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  background-color: #3b82f6;
}
</style>
