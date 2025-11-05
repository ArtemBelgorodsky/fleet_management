<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">
          <History :size="28" class="me-2" />
          История использования
        </h1>
        <p class="text-muted">Полная история использования техники</p>
      </div>
    </div>

    <!-- Фильтры -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label small text-muted">Техника</label>
            <select class="form-select" v-model="filters.vehicleId">
              <option value="">Все</option>
              <option 
                v-for="vehicle in vehiclesStore.vehicles" 
                :key="vehicle.id"
                :value="vehicle.id"
              >
                {{ vehicle.number }} - {{ vehicle.type }}
              </option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label small text-muted">Водитель</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="filters.driver"
              placeholder="Имя водителя"
            />
          </div>
          <div class="col-md-4">
            <label class="form-label small text-muted">Статус</label>
            <select class="form-select" v-model="filters.status">
              <option value="">Все</option>
              <option value="active">Активные</option>
              <option value="completed">Завершенные</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Таблица истории -->
    <div class="card border-0 shadow-sm">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Техника</th>
                <th>Водитель</th>
                <th>Дата выдачи</th>
                <th>Дата возврата</th>
                <th>Пробег (км)</th>
                <th>Топливо (л)</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in filteredHistory" :key="record.id">
                <td>
                  <div class="fw-medium">{{ getVehicleNumber(record.vehicleId) }}</div>
                  <small class="text-muted">{{ getVehicleType(record.vehicleId) }}</small>
                </td>
                <td>{{ record.driverName }}</td>
                <td>{{ formatDate(record.startDate) }}</td>
                <td>
                  <span v-if="record.endDate">{{ formatDate(record.endDate) }}</span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td>
                  <span v-if="record.mileageDriven">
                    {{ record.mileageDriven.toLocaleString() }}
                  </span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td>
                  <span v-if="record.fuelUsed">{{ record.fuelUsed }}</span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td>
                  <span :class="record.status === 'active' ? 'badge bg-warning text-dark' : 'badge bg-success'">
                    {{ record.status === 'active' ? 'Активно' : 'Завершено' }}
                  </span>
                </td>
                <td>
                  <button 
                    class="btn btn-sm btn-outline-primary"
                    @click="viewDetails(record)"
                  >
                    <Eye :size="16" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Модальное окно деталей -->
    <div 
      class="modal fade" 
      :class="{ show: showDetailsModal, 'd-block': showDetailsModal }"
      tabindex="-1"
      v-if="showDetailsModal && selectedRecord"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Детали использования</h5>
            <button type="button" class="btn-close" @click="showDetailsModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="text-muted small">Техника</label>
              <div class="fw-medium">
                {{ getVehicleNumber(selectedRecord.vehicleId) }} - 
                {{ getVehicleType(selectedRecord.vehicleId) }}
              </div>
            </div>
            <div class="mb-3">
              <label class="text-muted small">Водитель</label>
              <div class="fw-medium">{{ selectedRecord.driverName }}</div>
            </div>
            <div class="row mb-3">
              <div class="col-6">
                <label class="text-muted small">Дата выдачи</label>
                <div class="fw-medium">{{ formatDate(selectedRecord.startDate) }}</div>
              </div>
              <div class="col-6">
                <label class="text-muted small">Дата возврата</label>
                <div class="fw-medium">
                  {{ selectedRecord.endDate ? formatDate(selectedRecord.endDate) : '—' }}
                </div>
              </div>
            </div>
            <div class="row mb-3" v-if="selectedRecord.status === 'completed'">
              <div class="col-6">
                <label class="text-muted small">Пробег (км)</label>
                <div class="fw-medium">{{ selectedRecord.mileageDriven?.toLocaleString() || '—' }}</div>
              </div>
              <div class="col-6">
                <label class="text-muted small">Топливо (л)</label>
                <div class="fw-medium">{{ selectedRecord.fuelUsed || '—' }}</div>
              </div>
            </div>
            <div class="mb-3" v-if="selectedRecord.notes">
              <label class="text-muted small">Примечания</label>
              <div class="fw-medium">{{ selectedRecord.notes }}</div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showDetailsModal = false">
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
    <div 
      class="modal-backdrop fade" 
      :class="{ show: showDetailsModal }"
      v-if="showDetailsModal"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useHistoryStore } from '@/stores/history'
import { useVehiclesStore } from '@/stores/vehicles'
import { History, Eye } from 'lucide-vue-next'

const historyStore = useHistoryStore()
const vehiclesStore = useVehiclesStore()

const filters = ref({
  vehicleId: '',
  driver: '',
  status: ''
})

const showDetailsModal = ref(false)
const selectedRecord = ref(null)

const filteredHistory = computed(() => {
  let records = historyStore.history

  if (filters.value.vehicleId) {
    records = records.filter(r => r.vehicleId === filters.value.vehicleId)
  }

  if (filters.value.driver) {
    records = records.filter(r => 
      r.driverName.toLowerCase().includes(filters.value.driver.toLowerCase())
    )
  }

  if (filters.value.status) {
    records = records.filter(r => r.status === filters.value.status)
  }

  return records.sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
})

const getVehicleNumber = (vehicleId) => {
  const vehicle = vehiclesStore.vehicles.find(v => v.id === vehicleId)
  return vehicle?.number || 'N/A'
}

const getVehicleType = (vehicleId) => {
  const vehicle = vehiclesStore.vehicles.find(v => v.id === vehicleId)
  return vehicle?.type || 'N/A'
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const viewDetails = (record) => {
  selectedRecord.value = record
  showDetailsModal.value = true
}
</script>

<style scoped>
.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
