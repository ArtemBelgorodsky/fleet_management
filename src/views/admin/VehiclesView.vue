<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">Управление техникой</h1>
        <p class="text-muted">Парк спецтехники ООО Стройбат</p>
      </div>
      <div class="col-auto">
        <button class="btn btn-primary" @click="openAddModal">
          <Plus :size="18" class="me-1" />
          Добавить технику
        </button>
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
              <option value="excavator">Экскаватор</option>
              <option value="bulldozer">Бульдозер</option>
              <option value="crane">Автокран</option>
              <option value="loader">Погрузчик</option>
              <option value="dump-truck">Самосвал</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label small text-muted">Статус</label>
            <select class="form-select" v-model="filters.status">
              <option value="">Все</option>
              <option value="available">Доступна</option>
              <option value="in-use">В использовании</option>
              <option value="maintenance">На ремонте</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label small text-muted">Поиск</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="filters.search"
              placeholder="Название или номер"
            />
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
                <h5 class="mb-1">{{ vehicle.name }}</h5>
                <span :class="getStatusBadgeClass(vehicle.status)">
                  {{ getStatusText(vehicle.status) }}
                </span>
              </div>
              <div class="dropdown">
                <button 
                  class="btn btn-sm btn-light" 
                  type="button" 
                  data-bs-toggle="dropdown"
                >
                  <MoreVertical :size="16" />
                </button>
                <ul class="dropdown-menu">
                  <li>
                    <a class="dropdown-item" href="#" @click.prevent="editVehicle(vehicle)">
                      <Edit2 :size="16" class="me-2" />
                      Редактировать
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item text-danger" href="#" @click.prevent="deleteVehicle(vehicle.id)">
                      <Trash2 :size="16" class="me-2" />
                      Удалить
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            
            <div class="mb-2">
              <div class="text-muted small">Гос. номер</div>
              <div class="fw-medium">{{ vehicle.registrationNumber }}</div>
            </div>
            
            <div class="mb-2">
              <div class="text-muted small">Тип</div>
              <div class="fw-medium">{{ getVehicleTypeText(vehicle.type) }}</div>
            </div>
            
            <div class="row mb-2">
              <div class="col-6">
                <div class="text-muted small">Год</div>
                <div class="fw-medium">{{ vehicle.year }}</div>
              </div>
              <div class="col-6">
                <div class="text-muted small">Пробег</div>
                <div class="fw-medium">{{ vehicle.mileage.toLocaleString() }} км</div>
              </div>
            </div>
            
            <div class="mb-3">
              <div class="text-muted small mb-1">Топливо</div>
              <div class="progress" style="height: 20px;">
                <div 
                  class="progress-bar" 
                  :class="getFuelLevelClass(vehicle.fuelLevel)"
                  :style="{ width: vehicle.fuelLevel + '%' }"
                >
                  {{ vehicle.fuelLevel }}%
                </div>
              </div>
            </div>

            <div v-if="vehicle.status === 'in-use'" class="alert alert-warning py-2 mb-0">
              <small>
                <strong>Водитель:</strong> {{ vehicle.currentDriver }}
                <br>
                <strong>Назначен:</strong> {{ formatDateTime(vehicle.takenAt) }}
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Модальное окно -->
    <div 
      class="modal fade" 
      :class="{ show: showModal, 'd-block': showModal }"
      tabindex="-1"
      v-if="showModal"
    >
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingVehicle ? 'Редактировать технику' : 'Добавить технику' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveVehicle">
              <div class="mb-3">
                <label class="form-label">Название техники *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="vehicleForm.name"
                  placeholder="Например: Экскаватор Caterpillar 320D"
                  required
                />
              </div>
              
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Тип техники *</label>
                  <select class="form-select" v-model="vehicleForm.type" required>
                    <option value="">Выберите тип</option>
                    <option value="excavator">Экскаватор</option>
                    <option value="bulldozer">Бульдозер</option>
                    <option value="crane">Автокран</option>
                    <option value="loader">Погрузчик</option>
                    <option value="dump-truck">Самосвал</option>
                  </select>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Гос. номер *</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="vehicleForm.registrationNumber"
                    placeholder="М123АВ777"
                    required
                  />
                </div>
              </div>
              
              <div class="row">
                <div class="col-md-4 mb-3">
                  <label class="form-label">Год выпуска *</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="vehicleForm.year"
                    min="1990"
                    :max="new Date().getFullYear()"
                    required
                  />
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Пробег (км) *</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="vehicleForm.mileage"
                    min="0"
                    required
                  />
                </div>
                <div class="col-md-4 mb-3">
                  <label class="form-label">Топливо (%) *</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="vehicleForm.fuelLevel"
                    min="0"
                    max="100"
                    required
                  />
                </div>
              </div>
              
              <div class="mb-3">
                <label class="form-label">Статус</label>
                <select class="form-select" v-model="vehicleForm.status" disabled>
                  <option value="available">Доступна</option>
                  <option value="in-use">В использовании</option>
                  <option value="maintenance">На ремонте</option>
                </select>
                <small class="text-muted">Статус устанавливается автоматически при назначении/снятии водителя</small>
              </div>

              <div class="mb-3">
                <label class="form-label">Назначенный водитель</label>
                <select class="form-select" v-model="vehicleForm.assignedDriver">
                  <option value="">Не назначен</option>
                  <option v-for="driver in driversStore.getAvailableDrivers()" :key="driver.id" :value="driver.name">
                    {{ driver.name }}
                  </option>
                </select>
              </div>

              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" @click="closeModal">
                  Отмена
                </button>
                <button type="submit" class="btn btn-primary">
                  {{ editingVehicle ? 'Сохранить' : 'Добавить' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
    <div 
      class="modal-backdrop fade" 
      :class="{ show: showModal }"
      v-if="showModal"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useVehiclesStore } from '@/stores/vehicles'
import { useDriversStore } from '@/stores/drivers'
import {
  Plus,
  MoreVertical,
  Edit2,
  Trash2
} from 'lucide-vue-next'

const vehiclesStore = useVehiclesStore()
const driversStore = useDriversStore()

const showModal = ref(false)
const editingVehicle = ref(null)
const filters = ref({
  type: '',
  status: '',
  search: ''
})

const vehicleForm = ref({
  name: '',
  type: '',
  registrationNumber: '',
  year: new Date().getFullYear(),
  mileage: 0,
  fuelLevel: 100,
  status: 'available',
  assignedDriver: ''
})

const vehicleTypes = {
  'excavator': 'Экскаватор',
  'bulldozer': 'Бульдозер',
  'crane': 'Автокран',
  'loader': 'Погрузчик',
  'dump-truck': 'Самосвал'
}

const filteredVehicles = computed(() => {
  let vehicles = vehiclesStore.vehicles

  if (filters.value.type) {
    vehicles = vehicles.filter(v => v.type === filters.value.type)
  }

  if (filters.value.status) {
    vehicles = vehicles.filter(v => v.status === filters.value.status)
  }

  if (filters.value.search) {
    const search = filters.value.search.toLowerCase()
    vehicles = vehicles.filter(v => 
      v.name.toLowerCase().includes(search) ||
      v.registrationNumber.toLowerCase().includes(search)
    )
  }

  return vehicles
})

function getVehicleTypeText(type) {
  return vehicleTypes[type] || type
}

function getStatusBadgeClass(status) {
  const classes = {
    'available': 'badge bg-success',
    'in-use': 'badge bg-warning text-dark',
    'maintenance': 'badge bg-danger'
  }
  return classes[status] || 'badge bg-secondary'
}

function getStatusText(status) {
  const texts = {
    'available': 'Доступна',
    'in-use': 'В использовании',
    'maintenance': 'На ремонте'
  }
  return texts[status] || status
}

function getFuelLevelClass(level) {
  if (level > 50) return 'bg-success'
  if (level > 25) return 'bg-warning'
  return 'bg-danger'
}

function openAddModal() {
  editingVehicle.value = null
  vehicleForm.value = {
    name: '',
    type: '',
    registrationNumber: '',
    year: new Date().getFullYear(),
    mileage: 0,
    fuelLevel: 100,
    status: 'available',
    assignedDriver: ''
  }
  showModal.value = true
}

function editVehicle(vehicle) {
  editingVehicle.value = vehicle
  vehicleForm.value = { ...vehicle }
  showModal.value = true
}

function deleteVehicle(id) {
  if (confirm('Вы уверены, что хотите удалить эту технику?')) {
    vehiclesStore.deleteVehicle(id)
  }
}

function saveVehicle() {
  const formData = { ...vehicleForm.value }

  // Обрабатываем назначение водителя независимо от статуса
  if (formData.assignedDriver) {
    formData.currentDriver = formData.assignedDriver
    formData.takenAt = new Date().toISOString()
    formData.status = 'in-use' // Автоматически устанавливаем статус "В использовании"
  } else {
    // Если водитель не назначен, очищаем поля водителя
    formData.currentDriver = null
    formData.takenAt = null
    formData.status = 'available' // Автоматически устанавливаем статус "Доступна"
  }

  if (editingVehicle.value) {
    vehiclesStore.updateVehicle(editingVehicle.value.id, formData)
  } else {
    vehiclesStore.addVehicle(formData)
  }
  closeModal()
}

function closeModal() {
  showModal.value = false
  editingVehicle.value = null
}
function formatDateTime(dateString) {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
