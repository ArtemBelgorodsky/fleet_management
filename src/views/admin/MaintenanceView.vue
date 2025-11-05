<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">Техническое обслуживание</h1>
        <p class="text-muted">График ТО и ремонтов</p>
      </div>
    </div>

    <!-- Техника на ремонте -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0 text-danger">
          <AlertCircle :size="20" class="me-2" />
          Техника на ремонте
        </h5>
      </div>
      <div class="card-body">
        <div v-if="maintenanceVehicles.length === 0" class="text-center py-4 text-muted">
          <CheckCircle :size="48" class="mb-3 opacity-50" />
          <p class="mb-0">Вся техника в рабочем состоянии</p>
        </div>
        <div v-else class="row g-3">
          <div v-for="vehicle in maintenanceVehicles" :key="vehicle.id" class="col-md-6">
            <div class="card border-danger">
              <div class="card-body">
                <h6 class="mb-2">{{ vehicle.name }}</h6>
                <div class="row g-2 small">
                  <div class="col-6">
                    <div class="text-muted">Гос. номер</div>
                    <div class="fw-medium">{{ vehicle.registrationNumber }}</div>
                  </div>
                  <div class="col-6">
                    <div class="text-muted">Последнее ТО</div>
                    <div class="fw-medium">{{ formatDate(vehicle.lastMaintenance) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- График ТО -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">График технического обслуживания</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Техника</th>
                <th>Гос. номер</th>
                <th>Пробег</th>
                <th>Последнее ТО</th>
                <th>Следующее ТО</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="vehicle in sortedVehicles" :key="vehicle.id">
                <td>
                  <div class="fw-medium">{{ vehicle.name }}</div>
                  <small class="text-muted">{{ getVehicleTypeText(vehicle.type) }}</small>
                </td>
                <td>{{ vehicle.registrationNumber }}</td>
                <td>{{ vehicle.mileage.toLocaleString() }} км</td>
                <td>{{ formatDate(vehicle.lastMaintenance) }}</td>
                <td>{{ formatDate(vehicle.nextMaintenance) }}</td>
                <td>
                  <span :class="getMaintenanceStatusClass(vehicle.nextMaintenance)">
                    {{ getMaintenanceStatusText(vehicle.nextMaintenance) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useVehiclesStore } from '@/stores/vehicles'
import { AlertCircle, CheckCircle } from 'lucide-vue-next'

const vehiclesStore = useVehiclesStore()

const maintenanceVehicles = computed(() => 
  vehiclesStore.vehicles.filter(v => v.status === 'maintenance')
)

const sortedVehicles = computed(() => {
  return [...vehiclesStore.vehicles].sort((a, b) => {
    return new Date(a.nextMaintenance) - new Date(b.nextMaintenance)
  })
})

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

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

function getMaintenanceStatusClass(nextMaintenanceDate) {
  const daysUntil = Math.ceil((new Date(nextMaintenanceDate) - new Date()) / (1000 * 60 * 60 * 24))
  
  if (daysUntil < 0) return 'badge bg-danger'
  if (daysUntil < 7) return 'badge bg-warning text-dark'
  return 'badge bg-success'
}

function getMaintenanceStatusText(nextMaintenanceDate) {
  const daysUntil = Math.ceil((new Date(nextMaintenanceDate) - new Date()) / (1000 * 60 * 60 * 24))
  
  if (daysUntil < 0) return 'Просрочено'
  if (daysUntil < 7) return `Через ${daysUntil} дн.`
  return 'В норме'
}
</script>
