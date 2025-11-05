import { defineStore } from "pinia"
import { ref, computed } from "vue"

export const useHistoryStore = defineStore("history", () => {
  const records = ref([
    {
      id: 1,
      vehicleId: 2,
      vehicleName: "Бульдозер Komatsu D65",
      driverName: "Петров Петр Петрович",
      takenAt: "2025-01-03T09:00:00",
      returnedAt: "2025-01-03T18:00:00",
      mileageBefore: 8700,
      mileageAfter: 8750,
      fuelUsed: 45,
      notes: "Работа на объекте №5, все в порядке",
    },
    {
      id: 2,
      vehicleId: 1,
      vehicleName: "Экскаватор Caterpillar 320D",
      driverName: "Сидоров Сидор Сидорович",
      takenAt: "2025-01-02T08:30:00",
      returnedAt: "2025-01-02T17:30:00",
      mileageBefore: 15380,
      mileageAfter: 15420,
      fuelUsed: 38,
      notes: "Земляные работы, техника в отличном состоянии",
    },
  ])

  function addRecord(record) {
    const newRecord = {
      ...record,
      id: Math.max(...records.value.map((r) => r.id), 0) + 1,
    }
    records.value.unshift(newRecord)
  }

  function getRecordsByDriver(driverName) {
    return records.value.filter((r) => r.driverName === driverName)
  }

  function getRecordsByVehicle(vehicleId) {
    return records.value.filter((r) => r.vehicleId === vehicleId)
  }

  const totalRecords = computed(() => records.value.length)

  const totalMileage = computed(() => records.value.reduce((sum, r) => sum + (r.mileageAfter - r.mileageBefore), 0))

  const totalFuelUsed = computed(() => records.value.reduce((sum, r) => sum + r.fuelUsed, 0))

  return {
    records,
    addRecord,
    getRecordsByDriver,
    getRecordsByVehicle,
    totalRecords,
    totalMileage,
    totalFuelUsed,
  }
})
