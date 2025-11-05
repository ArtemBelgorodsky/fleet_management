<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">
          <User :size="28" class="me-2" />
          Личный кабинет водителя
        </h1>
        <p class="text-muted">{{ authStore.user?.name }}</p>
      </div>
    </div>

    <!-- Текущая активная техника -->
    <div v-if="activeVehicle" class="card border-0 shadow-sm mb-4 border-start border-warning border-4">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h5 class="mb-1">
              <Clock :size="20" class="me-2 text-warning" />
              Техника в использовании
            </h5>
            <p class="text-muted mb-0 small">Не забудьте вернуть технику после использования</p>
          </div>
          <span class="badge bg-warning text-dark">Активно</span>
        </div>
        
        <div class="row g-3">
          <div class="col-md-3">
            <div class="text-muted small">Номер техники</div>
            <div class="fw-bold">{{ getVehicle(activeVehicle.vehicleId)?.number }}</div>
          </div>
          <div class="col-md-3">
            <div class="text-muted small">Тип</div>
            <div class="fw-bold">{{ getVehicle(activeVehicle.vehicleId)?.type }}</div>
          </div>
          <div class="col-md-3">
            <div class="text-muted small">Марка/Модель</div>
            <div class="fw-bold">
              {{ getVehicle(activeVehicle.vehicleId)?.brand }} 
              {{ getVehicle(activeVehicle.vehicleId)?.model }}
            </div>
          </div>
          <div class="col-md-3">
            <div class="text-muted small">Взято</div>
            <div class="fw-bold">{{ formatDate(activeVehicle.startDate) }}</div>
          </div>
        </div>

        <div class="mt-3">
          <button 
            class="btn btn-primary"
            @click="showReturnModal = true"
          >
            <CheckCircle :size="18" class="me-1" />
            Вернуть технику
          </button>
        </div>
      </div>
    </div>

    <!-- Доступная техника -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">Доступная техника</h5>
      </div>
      <div class="card-body">
        <div v-if="availableVehicles.length === 0" class="text-center py-5 text-muted">
          <Truck :size="48" class="mb-3 opacity-50" />
          <p class="mb-0">Нет доступной техники</p>
        </div>
        <div v-else class="row g-3">
          <div 
            v-for="vehicle in availableVehicles" 
            :key="vehicle.id"
            class="col-md-6 col-lg-4"
          >
            <div class="card h-100 border">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h6 class="mb-1">{{ vehicle.number }}</h6>
                    <span class="badge bg-success">Доступна</span>
                  </div>
                  <Truck :size="24" class="text-primary" />
                </div>
                
                <div class="mb-2">
                  <div class="text-muted small">Тип техники</div>
                  <div class="fw-medium">{{ vehicle.type }}</div>
                </div>
                
                <div class="mb-2">
                  <div class="text-muted small">Марка/Модель</div>
                  <div class="fw-medium">{{ vehicle.brand }} {{ vehicle.model }}</div>
                </div>
                
                <div class="mb-3">
                  <div class="text-muted small">Год выпуска</div>
                  <div class="fw-medium">{{ vehicle.year }}</div>
                </div>
                
                <button 
                  class="btn btn-primary w-100"
                  @click="takeVehicle(vehicle)"
                  :disabled="!!activeVehicle"
                >
                  <Key :size="18" class="me-1" />
                  Взять в использование
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- История водителя -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">Моя история</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Техника</th>
                <th>Дата выдачи</th>
                <th>Дата возврата</th>
                <th>Пробег (км)</th>
                <th>Топливо (л)</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in driverHistory" :key="record.id">
                <td>
                  <div class="fw-medium">{{ getVehicle(record.vehicleId)?.number }}</div>
                  <small class="text-muted">{{ getVehicle(record.vehicleId)?.type }}</small>
                </td>
                <td>{{ formatDate(record.startDate) }}</td>
                <td>
                  <span v-if="record.endDate">{{ formatDate(record.endDate) }}</span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td>
                  <span v-if="record.mileageDriven">{{ record.mileageDriven.toLocaleString() }}</span>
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
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Модальное окно возврата техники -->
    <div 
      class="modal fade" 
      :class="{ show: showReturnModal, 'd-block': showReturnModal }"
      tabindex="-1"
      v-if="showReturnModal"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Возврат техники</h5>
            <button type="button" class="btn-close" @click="closeReturnModal"></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-info mb-3">
              <Info :size="18" class="me-2" />
              Пожалуйста, заполните данные о пробеге и расходе топлива
            </div>
            
            <form @submit.prevent="returnVehicle">
              <div class="mb-3">
                <label class="form-label">Техника</label>
                <input 
                  type="text" 
                  class="form-control" 
                  :value="getVehicle(activeVehicle?.vehicleId)?.number + ' - ' + getVehicle(activeVehicle?.vehicleId)?.type"
                  disabled
                />
              </div>
              
              <div class="mb-3">
                <label class="form-label">Пробег за поездку (км) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="returnForm.mileageDriven"
                  min="0"
                  required
                  placeholder="Введите пробег"
                />
              </div>
              
              <div class="mb-3">
                <label class="form-label">Израсходовано топлива (л) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="returnForm.fuelUsed"
                  min="0"
                  step="0.1"
                  required
                  placeholder="Введите расход топлива"
                />
              </div>
              
              <div class="mb-3">
                <label class="form-label">Примечания</label>
                <textarea 
                  class="form-control" 
                  v-model="returnForm.notes"
                  rows="3"
                  placeholder="Опишите состояние техники, проблемы (если есть)"
                ></textarea>
              </div>
              
              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" @click="closeReturnModal">
                  Отмена
                </button>
                <button type="submit" class="btn btn-primary">
                  Подтвердить возврат
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
    <div 
      class="modal-backdrop fade" 
      :class="{ show: showReturnModal }"
      v-if="showReturnModal"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useVehiclesStore } from '@/stores/vehicles'
import { useHistoryStore } from '@/stores/history'
import { 
  User, 
  Clock, 
  CheckCircle, 
  Truck, 
  Key,
  Info
} from 'lucide-vue-next'

const authStore = useAuthStore()
const vehiclesStore = useVehiclesStore()
const historyStore = useHistoryStore()

const showReturnModal = ref(false)
const returnForm = ref({
  mileageDriven: 0,
  fuelUsed: 0,
  notes: ''
})

const availableVehicles = computed(() => 
  vehiclesStore.vehicles.filter(v => v.status === 'available')
)

const activeVehicle = computed(() => 
  historyStore.history.find(h => 
    h.driverName === authStore.user?.name && h.status === 'active'
  )
)

const driverHistory = computed(() => 
  historyStore.history
    .filter(h => h.driverName === authStore.user?.name)
    .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
)

const getVehicle = (vehicleId) => {
  return vehiclesStore.vehicles.find(v => v.id === vehicleId)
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

const takeVehicle = (vehicle) => {
  if (activeVehicle.value) {
    alert('У вас уже есть техника в использовании. Сначала верните её.')
    return
  }
  
  if (confirm(`Взять в использование ${vehicle.number} - ${vehicle.type}?`)) {
    historyStore.addHistory({
      vehicleId: vehicle.id,
      driverName: authStore.user.name,
      startDate: new Date().toISOString(),
      status: 'active'
    })
    
    vehiclesStore.updateVehicle(vehicle.id, { status: 'in-use' })
  }
}

const returnVehicle = () => {
  if (!activeVehicle.value) return
  
  const vehicle = getVehicle(activeVehicle.value.vehicleId)
  
  historyStore.updateHistory(activeVehicle.value.id, {
    endDate: new Date().toISOString(),
    mileageDriven: returnForm.value.mileageDriven,
    fuelUsed: returnForm.value.fuelUsed,
    notes: returnForm.value.notes,
    status: 'completed'
  })
  
  vehiclesStore.updateVehicle(vehicle.id, {
    status: 'available',
    mileage: vehicle.mileage + returnForm.value.mileageDriven
  })
  
  closeReturnModal()
  alert('Техника успешно возвращена!')
}

const closeReturnModal = () => {
  showReturnModal.value = false
  returnForm.value = {
    mileageDriven: 0,
    fuelUsed: 0,
    notes: ''
  }
}
</script>

<style scoped>
.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
