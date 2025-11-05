import { createRouter, createWebHistory } from "vue-router"
import { useAuthStore } from "@/stores/auth"

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: "/login",
    },
    {
      path: "/login",
      name: "login",
      component: () => import("@/views/LoginView.vue"),
      meta: { requiresGuest: true },
    },
    {
      path: "/admin",
      name: "admin",
      component: () => import("@/views/admin/AdminLayout.vue"),
      meta: { requiresAuth: true, role: "admin" },
      children: [
        {
          path: "",
          redirect: "/admin/dashboard",
        },
        {
          path: "dashboard",
          name: "admin-dashboard",
          component: () => import("@/views/admin/DashboardView.vue"),
        },
        {
          path: "vehicles",
          name: "admin-vehicles",
          component: () => import("@/views/admin/VehiclesView.vue"),
        },
        {
          path: "drivers",
          name: "admin-drivers",
          component: () => import("@/views/admin/DriversView.vue"),
        },
        {
          path: "maintenance",
          name: "admin-maintenance",
          component: () => import("@/views/admin/MaintenanceView.vue"),
        },
        {
          path: "reports",
          name: "admin-reports",
          component: () => import("@/views/admin/ReportsView.vue"),
        },
      ],
    },
    {
      path: "/driver",
      name: "driver",
      component: () => import("@/views/driver/DriverLayout.vue"),
      meta: { requiresAuth: true, role: "driver" },
      children: [
        {
          path: "",
          redirect: "/driver/dashboard",
        },
        {
          path: "dashboard",
          name: "driver-dashboard",
          component: () => import("@/views/driver/DashboardView.vue"),
        },
        {
          path: "my-vehicle",
          name: "driver-vehicle",
          component: () => import("@/views/driver/MyVehicleView.vue"),
        },
        {
          path: "history",
          name: "driver-history",
          component: () => import("@/views/driver/HistoryView.vue"),
        },
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next("/login")
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    if (authStore.user.role === "admin") {
      next("/admin")
    } else {
      next("/driver")
    }
  } else if (to.meta.role && authStore.user?.role !== to.meta.role) {
    next("/")
  } else {
    next()
  }
})

export default router
