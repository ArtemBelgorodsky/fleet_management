<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">Управление водителями</h1>
        <p class="text-muted">Информация о водителях и их активности</p>
      </div>
      <div class="col-auto">
        <button class="btn btn-primary" @click="openAddModal">
          <Plus :size="18" class="me-1" />
          Добавить водителя
        </button>
      </div>
    </div>

    <!-- Статистика водителей -->
    <div class="row g-3 mb-4">
      <div v-for="driver in driverStats" :key="driver.name" class="col-md-6 col-lg-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-start mb-3">
              <div class="bg-primary bg-opacity-10 rounded-circle p-3 me-3">
                <User :size="24" class="text-primary" />
              </div>
              <div class="flex-grow-1">
                  <h6 class="mb-1">{{ driver.name }}</h6>
                  <small class="text-muted">Водитель</small>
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
                      <a class="dropdown-item" href="#" @click.prevent="editDriver(driver)">
                        <Edit2 :size="16" class="me-2" />
                        Редактировать
                      </a>
                    </li>
                    <li>
                      <a class="dropdown-item text-danger" href="#" @click.prevent="deleteDriver(driver.id)">
                        <Trash2 :size="16" class="me-2" />
                        Удалить
                      </a>
                    </li>
                  </ul>
                </div>
            </div>
            
            <div class="row g-2">
              <div class="col-6">
                <div class="text-muted small">Поездок</div>
                <div class="fw-bold">{{ driver.trips }}</div>
              </div>
              <div class="col-6">
                <div class="text-muted small">Пробег</div>
                <div class="fw-bold">{{ driver.mileage.toLocaleString() }} км</div>
              </div>
              <div class="col-6">
                <div class="text-muted small">Топливо</div>
                <div class="fw-bold">{{ driver.fuel }} л</div>
              </div>
              <div class="col-6">
                <div class="text-muted small">Средний расход</div>
                <div class="fw-bold">{{ driver.avgConsumption }} л/100км</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- История по водителям -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="mb-0">История использования</h5>
          <select class="form-select w-auto" v-model="selectedDriver">
            <option value="">Все водители</option>
            <option v-for="driver in uniqueDrivers" :key="driver" :value="driver">
              {{ driver }}
            </option>
          </select>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Водитель</th>
                <th>Техника</th>
                <th>Взято</th>
                <th>Возвращено</th>
                <th>Пробег</th>
                <th>Топливо</th>
                <th>Примечания</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in filteredRecords" :key="record.id">
                <td>{{ record.driverName }}</td>
                <td>{{ record.vehicleName }}</td>
                <td>{{ formatDateTime(record.takenAt) }}</td>
                <td>{{ formatDateTime(record.returnedAt) }}</td>
                <td>{{ record.mileageAfter - record.mileageBefore }} км</td>
                <td>{{ record.fuelUsed }} л</td>
                <td>
                  <small class="text-muted">{{ record.notes || '—' }}</small>
                </td>
              </tr>
            </tbody>
          </table>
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
              {{ editingDriver ? 'Редактировать водителя' : 'Добавить водителя' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveDriver">
              <div class="mb-3">
                <label class="form-label">ФИО *</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="driverForm.name"
                  placeholder="Иванов Иван Иванович"
                  required
                />
              </div>

              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Номер удостоверения *</label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="driverForm.licenseNumber"
                    placeholder="1234567890"
                    required
                  />
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Телефон *</label>
                  <input
                    type="tel"
                    class="form-control"
                    v-model="driverForm.phone"
                    placeholder="+7 (999) 123-45-67"
                    required
                  />
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Статус *</label>
                <select class="form-select" v-model="driverForm.status" required>
                  <option value="active">Активен</option>
                  <option value="inactive">Неактивен</option>
                </select>
              </div>

              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-secondary" @click="closeModal">
                  Отмена
                </button>
                <button type="submit" class="btn btn-primary">
                  {{ editingDriver ? 'Сохранить' : 'Добавить' }}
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
import { useHistoryStore } from '@/stores/history'
import { useDriversStore } from '@/stores/drivers'
import { User, Plus, MoreVertical, Edit2, Trash2 } from 'lucide-vue-next'

const historyStore = useHistoryStore()
const driversStore = useDriversStore()
const selectedDriver = ref('')
const showModal = ref(false)
const editingDriver = ref(null)
const driverForm = ref({
  name: '',
  licenseNumber: '',
  phone: '',
  status: 'active'
})

const uniqueDrivers = computed(() => {
  const drivers = new Set(historyStore.records.map(r => r.driverName))
  return Array.from(drivers)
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
  
  return Object.values(stats).map(stat => ({
    ...stat,
    avgConsumption: stat.mileage > 0 
      ? ((stat.fuel / stat.mileage) * 100).toFixed(1)
      : 0
  }))
})

const filteredRecords = computed(() => {
  if (!selectedDriver.value) {
    return historyStore.records
  }
  return historyStore.records.filter(r => r.driverName === selectedDriver.value)
})

function formatDateTime(dateString) {
  return new Date(dateString).toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function openAddModal() {
  editingDriver.value = null
  driverForm.value = {
    name: '',
    licenseNumber: '',
    phone: '',
    status: 'active'
  }
  showModal.value = true
}

function editDriver(driver) {
  editingDriver.value = driver
  driverForm.value = { ...driver }
  showModal.value = true
}

function deleteDriver(id) {
  if (confirm('Вы уверены, что хотите удалить этого водителя?')) {
    driversStore.deleteDriver(id)
  }
}

function saveDriver() {
  if (editingDriver.value) {
    driversStore.updateDriver(editingDriver.value.id, driverForm.value)
  } else {
    driversStore.addDriver(driverForm.value)
  }
  closeModal()
}

function closeModal() {
  showModal.value = false
  editingDriver.value = null
}
</script>

<style scoped>
.modal.show {
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
