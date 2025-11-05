<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">Моя техника</h1>
        <p class="text-muted">Информация о текущей технике в использовании</p>
      </div>
    </div>

    <div v-if="!currentVehicle" class="text-center py-5">
      <div class="mb-4">
        <Truck :size="64" class="text-muted opacity-50" />
      </div>
      <h4 class="text-muted">У вас нет техники в использовании</h4>
      <p class="text-muted">Перейдите на главную страницу, чтобы взять технику</p>
      <router-link to="/driver/dashboard" class="btn btn-primary">
        Перейти к выбору техники
      </router-link>
    </div>

    <div v-else>
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-body">
          <div class="row">
            <div class="col-md-8">
              <h3 class="mb-3">{{ currentVehicle.name }}</h3>
              
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <div class="text-muted small">Гос. номер</div>
                  <div class="h5">{{ currentVehicle.registrationNumber }}</div>
                </div>
                <div class="col-md-6">
                  <div class="text-muted small">Тип техники</div>
                  <div class="h5">{{ getVehicleTypeText(currentVehicle.type) }}</div>
                </div>
                <div class="col-md-6">
                  <div class="text-muted small">Год выпуска</div>
                  <div class="h5">{{ currentVehicle.year }}</div>
                </div>
                <div class="col-md-6">
                  <div class="text-muted small">Пробег</div>
                  <div class="h5">{{ currentVehicle.mileage.toLocaleString() }} км</div>
                </div>
              </div>

              <div class="mb-4">
                <div class="text-muted small mb-2">Уровень топлива</div>
                <div class="progress" style="height: 30px;">
                  <div 
                    class="progress-bar" 
                    :class="getFuelLevelClass(currentVehicle.fuelLevel)"
                    :style="{ width: currentVehicle.fuelLevel + '%' }"
                  >
                    {{ currentVehicle.fuelLevel }}%
                  </div>
                </div>
              </div>

              <div class="alert alert-info">
                <Clock :size="20" class="me-2" />
                <strong>Взято:</strong> {{ formatDateTime(currentVehicle.takenAt) }}
              </div>
            </div>

            <div class="col-md-4">
              <div class="card bg-light">
                <div class="card-body">
                  <h6 class="mb-3">Техническое обслуживание</h6>
                  <div class="mb-3">
                    <div class="text-muted small">Последнее ТО</div>
                    <div class="fw-medium">{{ formatDate(currentVehicle.lastMaintenance) }}</div>
                  </div>
                  <div class="mb-3">
                    <div class="text-muted small">Следующее ТО</div>
                    <div class="fw-medium">{{ formatDate(currentVehicle.nextMaintenance) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-4">
            <button 
              class="btn btn-primary btn-lg"
              @click="$router.push('/driver/dashboard')"
            >
              <CheckCircle :size="20" class="me-2" />
              Вернуть технику
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useVehiclesStore } from '@/stores/vehicles'
import { Truck, Clock, CheckCircle } from 'lucide-vue-next'

const authStore = useAuthStore()
const vehiclesStore = useVehiclesStore()

const currentVehicle = computed(() => 
  vehiclesStore.vehicles.find(v => 
    v.status === 'in-use' && v.currentDriver === authStore.user?.name
  )
)

const vehicleTypes = {
  'excavator': 'Экскаватор',
  'bulldozer': 'Бульдозер',
  'crane': 'Автокран',
  'loader': 'Погрузчик',
  'dump-truck': 'Самосвал'
}

function getVehicleTypeText(type) {
  return vehicleTypes[type] || type
}

function formatDateTime(dateString) {
  return new Date(dateString).toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

function getFuelLevelClass(level) {
  if (level > 50) return 'bg-success'
  if (level > 25) return 'bg-warning'
  return 'bg-danger'
}
</script>
