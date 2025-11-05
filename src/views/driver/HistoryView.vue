<template>
  <div class="container-fluid py-4">
    <div class="row mb-4">
      <div class="col">
        <h1 class="h3 mb-0">История использования</h1>
        <p class="text-muted">Ваши поездки и статистика</p>
      </div>
    </div>

    <!-- Статистика -->
    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-primary bg-opacity-10 rounded-3 p-3">
                  <TrendingUp class="text-primary" :size="24" />
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <div class="text-muted small">Всего поездок</div>
                <div class="h4 mb-0">{{ myHistory.length }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-success bg-opacity-10 rounded-3 p-3">
                  <Activity class="text-success" :size="24" />
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <div class="text-muted small">Общий пробег</div>
                <div class="h4 mb-0">{{ totalMileage.toLocaleString() }} км</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-warning bg-opacity-10 rounded-3 p-3">
                  <Fuel class="text-warning" :size="24" />
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <div class="text-muted small">Расход топлива</div>
                <div class="h4 mb-0">{{ totalFuel }} л</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- История -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <h5 class="mb-0">Детальная история</h5>
      </div>
      <div class="card-body p-0">
        <div v-if="myHistory.length === 0" class="text-center py-5 text-muted">
          <History :size="48" class="mb-3 opacity-50" />
          <p class="mb-0">История пуста</p>
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Техника</th>
                <th>Взято</th>
                <th>Возвращено</th>
                <th>Пробег (км)</th>
                <th>Топливо (л)</th>
                <th>Примечания</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in myHistory" :key="record.id">
                <td>
                  <div class="fw-medium">{{ record.vehicleName }}</div>
                </td>
                <td>{{ formatDateTime(record.takenAt) }}</td>
                <td>{{ formatDateTime(record.returnedAt) }}</td>
                <td>{{ record.mileageAfter - record.mileageBefore }}</td>
                <td>{{ record.fuelUsed }}</td>
                <td>
                  <small class="text-muted">{{ record.notes || '—' }}</small>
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
import { useAuthStore } from '@/stores/auth'
import { useHistoryStore } from '@/stores/history'
import { 
  TrendingUp, 
  Activity, 
  Fuel, 
  History 
} from 'lucide-vue-next'

const authStore = useAuthStore()
const historyStore = useHistoryStore()

const myHistory = computed(() => 
  historyStore.getRecordsByDriver(authStore.user?.name)
)

const totalMileage = computed(() => 
  myHistory.value.reduce((sum, r) => sum + (r.mileageAfter - r.mileageBefore), 0)
)

const totalFuel = computed(() => 
  myHistory.value.reduce((sum, r) => sum + r.fuelUsed, 0)
)

function formatDateTime(dateString) {
  return new Date(dateString).toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>
