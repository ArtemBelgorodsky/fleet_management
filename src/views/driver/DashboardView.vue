<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">Личный кабинет</h1>
        <p class="text-muted">{{ authStore.user?.name }}</p>
      </div>
    </div>

    <!-- Текущая техника -->
    <div v-if="currentVehicle" class="card border-0 shadow-sm mb-4 border-start border-warning border-4">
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
        
        <div class="row g-3 mb-3">
          <div class="col-md-3">
            <div class="text-muted small">Название</div>
            <div class="fw-bold">{{ currentVehicle.name }}</div>
          </div>
          <div class="col-md-3">
            <div class="text-muted small">Гос. номер</div>
            <div class="fw-bold">{{ currentVehicle.registrationNumber }}</div>
          </div>
          <div class="col-md-3">
            <div class="text-muted small">Взято</div>
            <div class="fw-bold">{{ formatDateTime(currentVehicle.takenAt) }}</div>
          </div>
          <div class="col-md-3">
            <div class="text-muted small">Топливо</div>
            <div class="progress" style="height: 24px;">
              <div 
                class="progress-bar" 
                :class="getFuelLevelClass(currentVehicle.fuelLevel)"
                :style="{ width: currentVehicle.fuelLevel + '%' }"
              >
                {{ currentVehicle.fuelLevel }}%
              </div>
            </div>
          </div>
        </div>

        <button 
          class="btn btn-primary"
          @click="showReturnModal = true"
        >
          <CheckCircle :size="18" class="me-1" />
          Вернуть технику
        </button>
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
                    <h6 class="mb-1">{{ vehicle.name }}</h6>
                    <span class="badge bg-success">Доступна</span>
                  </div>
                  <Truck :size="24" class="text-primary" />
                </div>
                
                <div class="mb-2">
                  <div class="text-muted small">Гос. номер</div>
                  <div class="fw-medium">{{ vehicle.registrationNumber }}</div>
                </div>
                
                <div class="mb-2">
                  <div class="text-muted small">Тип</div>
                  <div class="fw-medium">{{ getVehicleTypeText(vehicle.type) }}</div>
                </div>
                
                <div class="mb-3">
                  <div class="text-muted small">Год выпуска</div>
                  <div class="fw-medium">{{ vehicle.year }}</div>
                </div>
                
                <button 
                  class="btn btn-primary w-100"
                  @click="takeVehicle(vehicle)"
                  :disabled="!!currentVehicle"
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

    <!-- Моя история -->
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
                <th>Взято</th>
                <th>Возвращено</th>
                <th>Пробег (км)</th>
                <th>Топливо (л)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in myHistory" :key="record.id">
                <td>{{ record.vehicleName }}</td>
                <td>{{ formatDateTime(record.takenAt) }}</td>
                <td>{{ formatDateTime(record.returnedAt) }}</td>
                <td>{{ record.mileageAfter - record.mileageBefore }}</td>
                <td>{{ record.fuelUsed }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Модальное окно возврата -->
    <div 
      class="modal fade" 
      :class="{ show: showReturnModal, 'd-block': showReturnModal }"
      tabindex="-1"
      v-if="showReturnModal && currentVehicle"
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
                  :value="currentVehicle.name"
                  disabled
                />
              </div>
              
              <div class="mb-3">
                <label class="form-label">Пробег до поездки</label>
                <input 
                  type="text" 
                  class="form-control" 
                  :value="currentVehicle.mileage.toLocaleString() + ' км'"
                  disabled
                />
              </div>
              
              <div class="mb-3">
                <label class="form-label">Пробег после поездки (км) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="returnForm.mileageAfter"
                  :min="currentVehicle.mileage"
                  required
                  placeholder="Введите текущий пробег"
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
                <label class="form-label">Уровень топлива после поездки (%) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="returnForm.fuelLevel"
                  min="0"
                  max="100"
                  required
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
  mileageAfter: 0,
  fuelUsed: 0,
  fuelLevel: 100,
  notes: ''
})

const availableVehicles = computed(() => vehiclesStore.availableVehicles)

const currentVehicle = computed(() => 
  vehiclesStore.vehicles.find(v => 
    v.status === 'in-use' && v.currentDriver === authStore.user?.name
  )
)

const myHistory = computed(() => 
  historyStore.getRecordsByDriver(authStore.user?.name)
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

function getFuelLevelClass(level) {
  if (level > 50) return 'bg-success'
  if (level > 25) return 'bg-warning'
  return 'bg-danger'
}

function takeVehicle(vehicle) {
  if (currentVehicle.value) {
    alert('У вас уже есть техника в использовании. Сначала верните её.')
    return
  }
  
  if (confirm(`Взять в использование ${vehicle.name}?`)) {
    vehiclesStore.takeVehicle(vehicle.id, authStore.user.name)
    alert('Техника успешно взята в использование!')
  }
}

function returnVehicle() {
  if (!currentVehicle.value) return
  
  const success = vehiclesStore.returnVehicle(currentVehicle.value.id, {
    mileageBefore: currentVehicle.value.mileage,
    mileage: returnForm.value.mileageAfter,
    fuelUsed: returnForm.value.fuelUsed,
    fuelLevel: returnForm.value.fuelLevel,
    notes: returnForm.value.notes
  })
  
  if (success) {
    closeReturnModal()
    alert('Техника успешно возвращена!')
  }
}

function closeReturnModal() {
  showReturnModal.value = false
  returnForm.value = {
    mileageAfter: 0,
    fuelUsed: 0,
    fuelLevel: 100,
    notes: ''
  }
}
</script>

<style scoped>
.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
