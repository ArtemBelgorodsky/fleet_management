<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">
          <LayoutDashboard class="me-2" :size="28" />
          Панель администратора
        </h1>
        <p class="text-muted">ООО Стройбат - Управление парком спецтехники</p>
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
                <div class="h4 mb-0">{{ availableCount }}</div>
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
                <div class="h4 mb-0">{{ inUseCount }}</div>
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
                <div class="h4 mb-0">{{ maintenanceCount }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Управление техникой -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Парк спецтехники</h5>
          <button class="btn btn-primary" @click="showAddModal = true">
            <Plus :size="18" class="me-1" />
            Добавить технику
          </button>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Номер</th>
                <th>Тип техники</th>
                <th>Марка/Модель</th>
                <th>Год выпуска</th>
                <th>Пробег (км)</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="vehicle in vehiclesStore.vehicles" :key="vehicle.id">
                <td class="fw-medium">{{ vehicle.number }}</td>
                <td>{{ vehicle.type }}</td>
                <td>{{ vehicle.brand }} {{ vehicle.model }}</td>
                <td>{{ vehicle.year }}</td>
                <td>{{ vehicle.mileage.toLocaleString() }}</td>
                <td>
                  <span :class="getStatusBadgeClass(vehicle.status)">
                    {{ getStatusText(vehicle.status) }}
                  </span>
                </td>
                <td>
                  <button 
                    class="btn btn-sm btn-outline-primary me-2"
                    @click="editVehicle(vehicle)"
                  >
                    <Edit2 :size="16" />
                  </button>
                  <button 
                    class="btn btn-sm btn-outline-danger"
                    @click="deleteVehicle(vehicle.id)"
                  >
                    <Trash2 :size="16" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Модальное окно добавления техники -->
    <div 
      class="modal fade" 
      :class="{ show: showAddModal, 'd-block': showAddModal }"
      tabindex="-1"
      v-if="showAddModal"
    >
      <div class="modal-dialog modal-dialog-centered">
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
                <label class="form-label">Номер техники</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="vehicleForm.number"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label">Тип техники</label>
                <select class="form-select" v-model="vehicleForm.type" required>
                  <option value="">Выберите тип</option>
                  <option value="Экскаватор">Экскаватор</option>
                  <option value="Бульдозер">Бульдозер</option>
                  <option value="Автокран">Автокран</option>
                  <option value="Самосвал">Самосвал</option>
                  <option value="Погрузчик">Погрузчик</option>
                  <option value="Бетономешалка">Бетономешалка</option>
                </select>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Марка</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="vehicleForm.brand"
                    required
                  />
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Модель</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="vehicleForm.model"
                    required
                  />
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Год выпуска</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="vehicleForm.year"
                    min="1990"
                    :max="new Date().getFullYear()"
                    required
                  />
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Пробег (км)</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="vehicleForm.mileage"
                    min="0"
                    required
                  />
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Статус</label>
                <select class="form-select" v-model="vehicleForm.status" required>
                  <option value="available">Доступна</option>
                  <option value="in-use">В использовании</option>
                  <option value="maintenance">На ремонте</option>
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
      :class="{ show: showAddModal }"
      v-if="showAddModal"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useVehiclesStore } from '@/stores/vehicles'
import { 
  LayoutDashboard, 
  Truck, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Plus,
  Edit2,
  Trash2
} from 'lucide-vue-next'

const vehiclesStore = useVehiclesStore()

const showAddModal = ref(false)
const editingVehicle = ref(null)
const vehicleForm = ref({
  number: '',
  type: '',
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  mileage: 0,
  status: 'available'
})

const availableCount = computed(() => 
  vehiclesStore.vehicles.filter(v => v.status === 'available').length
)

const inUseCount = computed(() => 
  vehiclesStore.vehicles.filter(v => v.status === 'in-use').length
)

const maintenanceCount = computed(() => 
  vehiclesStore.vehicles.filter(v => v.status === 'maintenance').length
)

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

const editVehicle = (vehicle) => {
  editingVehicle.value = vehicle
  vehicleForm.value = { ...vehicle }
  showAddModal.value = true
}

const deleteVehicle = (id) => {
  if (confirm('Вы уверены, что хотите удалить эту технику?')) {
    vehiclesStore.deleteVehicle(id)
  }
}

const saveVehicle = () => {
  if (editingVehicle.value) {
    vehiclesStore.updateVehicle(editingVehicle.value.id, vehicleForm.value)
  } else {
    vehiclesStore.addVehicle(vehicleForm.value)
  }
  closeModal()
}

const closeModal = () => {
  showAddModal.value = false
  editingVehicle.value = null
  vehicleForm.value = {
    number: '',
    type: '',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    mileage: 0,
    status: 'available'
  }
}
</script>

<style scoped>
.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
