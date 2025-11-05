<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">
          <Truck :size="28" class="me-2" />
          Доступная техника
        </h1>
        <p class="text-muted">Выберите технику для использования</p>
      </div>
    </div>

    <!-- Фильтры -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label small text-muted">Тип техники</label>
            <select class="form-select" v-model="filters.type">
              <option value="">Все типы</option>
              <option value="Экскаватор">Экскаватор</option>
              <option value="Бульдозер">Бульдозер</option>
              <option value="Автокран">Автокран</option>
              <option value="Самосвал">Самосвал</option>
              <option value="Погрузчик">Погрузчик</option>
              <option value="Бетономешалка">Бетономешалка</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label small text-muted">Марка</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="filters.brand"
              placeholder="Поиск по марке"
            />
          </div>
          <div class="col-md-4">
            <label class="form-label small text-muted">Статус</label>
            <select class="form-select" v-model="filters.status">
              <option value="">Все</option>
              <option value="available">Доступна</option>
              <option value="in-use">В использовании</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Список техники -->
    <div class="row g-3">
      <div 
        v-for="vehicle in filteredVehicles" 
        :key="vehicle.id"
        class="col-md-6 col-lg-4"
      >
        <div class="card h-100 border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h5 class="mb-1">{{ vehicle.number }}</h5>
                <span :class="getStatusBadgeClass(vehicle.status)">
                  {{ getStatusText(vehicle.status) }}
                </span>
              </div>
              <div class="bg-primary bg-opacity-10 rounded-3 p-2">
                <Truck :size="24" class="text-primary" />
              </div>
            </div>
            
            <div class="mb-2">
              <div class="text-muted small">Тип техники</div>
              <div class="fw-medium">{{ vehicle.type }}</div>
            </div>
            
            <div class="mb-2">
              <div class="text-muted small">Марка/Модель</div>
              <div class="fw-medium">{{ vehicle.brand }} {{ vehicle.model }}</div>
            </div>
            
            <div class="row mb-3">
              <div class="col-6">
                <div class="text-muted small">Год выпуска</div>
                <div class="fw-medium">{{ vehicle.year }}</div>
              </div>
              <div class="col-6">
                <div class="text-muted small">Пробег</div>
                <div class="fw-medium">{{ vehicle.mileage.toLocaleString() }} км</div>
              </div>
            </div>
            
            <button
              class="btn w-100"
              :class="vehicle.status === 'available' ? 'btn-primary' : 'btn-secondary'"
              @click="takeVehicle(vehicle)"
              :disabled="vehicle.status !== 'available'"
            >
              <Key :size="18" class="me-1" />
              {{ vehicle.status === 'available' ? 'Взять в использование' : 'Недоступна' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="filteredVehicles.length === 0" class="text-center py-5 text-muted">
      <Truck :size="48" class="mb-3 opacity-50" />
      <p class="mb-0">Техника не найдена</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useVehiclesStore } from '@/stores/vehicles'
import { useHistoryStore } from '@/stores/history'
import { Truck, Key } from 'lucide-vue-next'

const authStore = useAuthStore()
const vehiclesStore = useVehiclesStore()
const historyStore = useHistoryStore()

const filters = ref({
  type: '',
  brand: '',
  status: ''
})

const activeVehicle = computed(() => 
  historyStore.history.find(h => 
    h.driverName === authStore.user?.name && h.status === 'active'
  )
)

const filteredVehicles = computed(() => {
  let vehicles = vehiclesStore.vehicles

  if (filters.value.type) {
    vehicles = vehicles.filter(v => v.type === filters.value.type)
  }

  if (filters.value.brand) {
    vehicles = vehicles.filter(v => 
      v.brand.toLowerCase().includes(filters.value.brand.toLowerCase())
    )
  }

  if (filters.value.status) {
    vehicles = vehicles.filter(v => v.status === filters.value.status)
  }

  return vehicles
})

const getStatusBadgeClass = (status) => {
  const classes = {
    'available': 'badge bg-success',
    'in-use': 'badge bg-warning text-dark',
    'maintenance': 'badge bg-danger'
  }
  return classes[status] || 'badge bg-secondary'
}

const getStatusText = (status) => {
  const texts = {
    'available': 'Доступна',
    'in-use': 'В использовании',
    'maintenance': 'На ремонте'
  }
  return texts[status] || status
}

const takeVehicle = (vehicle) => {
  if (vehicle.status !== 'available') {
    alert('Эта техника недоступна')
    return
  }

  if (confirm(`Взять в использование ${vehicle.number} - ${vehicle.type}?`)) {
    vehiclesStore.takeVehicle(vehicle.id, authStore.user.name)
    alert('Техника успешно взята в использование!')
  }
}
</script>
