<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">Отчеты и статистика</h1>
        <p class="text-muted">Аналитика использования парка техники</p>
      </div>
    </div>

    <!-- Общая статистика -->
    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div class="text-muted small">Общий пробег</div>
              <TrendingUp class="text-primary" :size="20" />
            </div>
            <div class="h3 mb-0">{{ historyStore.totalMileage.toLocaleString() }} км</div>
            <div class="small text-success mt-2">
              <ArrowUp :size="14" />
              За весь период
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div class="text-muted small">Общий расход топлива</div>
              <Fuel class="text-warning" :size="20" />
            </div>
            <div class="h3 mb-0">{{ historyStore.totalFuelUsed.toLocaleString() }} л</div>
            <div class="small text-muted mt-2">
              За весь период
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div class="text-muted small">Завершенных поездок</div>
              <CheckCircle class="text-success" :size="20" />
            </div>
            <div class="h3 mb-0">{{ historyStore.totalRecords }}</div>
            <div class="small text-muted mt-2">
              Всего записей
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div class="text-muted small">Средний расход</div>
              <Activity class="text-info" :size="20" />
            </div>
            <div class="h3 mb-0">{{ averageFuelConsumption }} л/100км</div>
            <div class="small text-muted mt-2">
              На 100 км
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Статистика по технике -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">Статистика по технике</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Техника</th>
                <th>Использований</th>
                <th>Пробег (км)</th>
                <th>Топливо (л)</th>
                <th>Средний расход</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="stat in vehicleStats" :key="stat.vehicleId">
                <td class="fw-medium">{{ stat.name }}</td>
                <td>{{ stat.trips }}</td>
                <td>{{ stat.mileage.toLocaleString() }}</td>
                <td>{{ stat.fuel.toLocaleString() }}</td>
                <td>
                  <span class="badge" :class="getFuelEfficiencyClass(stat.avgConsumption)">
                    {{ stat.avgConsumption }} л/100км
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Топ водителей -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">Активность водителей</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Водитель</th>
                <th>Поездок</th>
                <th>Пробег (км)</th>
                <th>Топливо (л)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="driver in driverStats" :key="driver.name">
                <td class="fw-medium">{{ driver.name }}</td>
                <td>{{ driver.trips }}</td>
                <td>{{ driver.mileage.toLocaleString() }}</td>
                <td>{{ driver.fuel.toLocaleString() }}</td>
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
import { useHistoryStore } from '@/stores/history'
import { useVehiclesStore } from '@/stores/vehicles'
import { 
  TrendingUp, 
  Fuel, 
  CheckCircle, 
  Activity,
  ArrowUp
} from 'lucide-vue-next'

const historyStore = useHistoryStore()
const vehiclesStore = useVehiclesStore()

const averageFuelConsumption = computed(() => {
  if (historyStore.totalMileage === 0) return 0
  return ((historyStore.totalFuelUsed / historyStore.totalMileage) * 100).toFixed(1)
})

const vehicleStats = computed(() => {
  const stats = {}
  
  historyStore.records.forEach(record => {
    if (!stats[record.vehicleId]) {
      const vehicle = vehiclesStore.vehicles.find(v => v.id === record.vehicleId)
      stats[record.vehicleId] = {
        vehicleId: record.vehicleId,
        name: vehicle?.name || record.vehicleName,
        trips: 0,
        mileage: 0,
        fuel: 0
      }
    }
    
    stats[record.vehicleId].trips++
    stats[record.vehicleId].mileage += record.mileageAfter - record.mileageBefore
    stats[record.vehicleId].fuel += record.fuelUsed
  })
  
  return Object.values(stats).map(stat => ({
    ...stat,
    avgConsumption: stat.mileage > 0 
      ? ((stat.fuel / stat.mileage) * 100).toFixed(1)
      : 0
  })).sort((a, b) => b.trips - a.trips)
})

const driverStats = computed(() => {
  const stats = {}
  
  historyStore.records.forEach(record => {
    if (!stats[record.driverName]) {
      stats[record.driverName] = {
        name: record.driverName,
        trips: 0,
        mileage: 0,
        fuel: 0
      }
    }
    
    stats[record.driverName].trips++
    stats[record.driverName].mileage += record.mileageAfter - record.mileageBefore
    stats[record.driverName].fuel += record.fuelUsed
  })
  
  return Object.values(stats).sort((a, b) => b.trips - a.trips)
})

function getFuelEfficiencyClass(consumption) {
  const value = parseFloat(consumption)
  if (value < 20) return 'bg-success'
  if (value < 30) return 'bg-warning text-dark'
  return 'bg-danger'
}
</script>
