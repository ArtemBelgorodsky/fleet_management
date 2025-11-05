<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">Панель управления</h1>
        <p class="text-muted">Обзор парка спецтехники</p>
      </div>
    </div>

    <!-- Статистика -->
    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-primary bg-opacity-10 rounded-3 p-3">
                  <Truck class="text-primary" :size="24" />
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <div class="text-muted small">Всего техники</div>
                <div class="h4 mb-0">{{ vehiclesStore.vehicles.length }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-success bg-opacity-10 rounded-3 p-3">
                  <CheckCircle class="text-success" :size="24" />
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <div class="text-muted small">Доступно</div>
                <div class="h4 mb-0">{{ vehiclesStore.availableVehicles.length }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-warning bg-opacity-10 rounded-3 p-3">
                  <Clock class="text-warning" :size="24" />
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <div class="text-muted small">В использовании</div>
                <div class="h4 mb-0">{{ vehiclesStore.inUseVehicles.length }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-danger bg-opacity-10 rounded-3 p-3">
                  <AlertCircle class="text-danger" :size="24" />
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <div class="text-muted small">На ремонте</div>
                <div class="h4 mb-0">{{ vehiclesStore.maintenanceVehicles.length }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Техника в использовании -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">Техника в использовании</h5>
      </div>
      <div class="card-body p-0">
        <div v-if="vehiclesStore.inUseVehicles.length === 0" class="text-center py-5 text-muted">
          <Clock :size="48" class="mb-3 opacity-50" />
          <p class="mb-0">Вся техника в гараже</p>
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Техника</th>
                <th>Гос. номер</th>
                <th>Водитель</th>
                <th>Взято</th>
                <th>Топливо</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="vehicle in vehiclesStore.inUseVehicles" :key="vehicle.id">
                <td>
                  <div class="fw-medium">{{ vehicle.name }}</div>
                  <small class="text-muted">{{ getVehicleTypeText(vehicle.type) }}</small>
                </td>
                <td>{{ vehicle.registrationNumber }}</td>
                <td>{{ vehicle.currentDriver }}</td>
                <td>{{ formatDateTime(vehicle.takenAt) }}</td>
                <td>
                  <div class="progress" style="height: 20px;">
                    <div 
                      class="progress-bar" 
                      :class="getFuelLevelClass(vehicle.fuelLevel)"
                      :style="{ width: vehicle.fuelLevel + '%' }"
                    >
                      {{ vehicle.fuelLevel }}%
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Последние записи -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">Последние записи</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Техника</th>
                <th>Водитель</th>
                <th>Взято</th>
                <th>Возвращено</th>
                <th>Пробег</th>
                <th>Топливо</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in historyStore.records.slice(0, 5)" :key="record.id">
                <td>{{ record.vehicleName }}</td>
                <td>{{ record.driverName }}</td>
                <td>{{ formatDateTime(record.takenAt) }}</td>
                <td>{{ formatDateTime(record.returnedAt) }}</td>
                <td>{{ record.mileageAfter - record.mileageBefore }} км</td>
                <td>{{ record.fuelUsed }} л</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useVehiclesStore } from '@/stores/vehicles'
import { useHistoryStore } from '@/stores/history'
import { 
  Truck, 
  CheckCircle, 
  Clock, 
  AlertCircle 
} from 'lucide-vue-next'

const vehiclesStore = useVehiclesStore()
const historyStore = useHistoryStore()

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

function getFuelLevelClass(level) {
  if (level > 50) return 'bg-success'
  if (level > 25) return 'bg-warning'
  return 'bg-danger'
}
</script>
