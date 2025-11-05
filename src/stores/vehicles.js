import { defineStore } from "pinia"
import { ref, computed } from "vue"
import { useHistoryStore } from "./history"

export const useVehiclesStore = defineStore("vehicles", () => {
  const vehicles = ref([
    {
      id: 1,
      name: "Экскаватор Caterpillar 320D",
      type: "excavator",
      registrationNumber: "М123АВ777",
      status: "available",
      mileage: 15420,
      fuelLevel: 85,
      lastMaintenance: "2024-10-15",
      nextMaintenance: "2025-01-15",
      year: 2020,
      image: "/caterpillar-excavator.png",
    },
    {
      id: 2,
      name: "Бульдозер Komatsu D65",
      type: "bulldozer",
      registrationNumber: "М456СД777",
      status: "in-use",
      mileage: 8750,
      fuelLevel: 60,
      lastMaintenance: "2024-11-01",
      nextMaintenance: "2025-02-01",
      year: 2021,
      currentDriver: "Петров Петр Петрович",
      takenAt: "2025-01-05T08:00:00",
      image: "/komatsu-bulldozer.png",
    },
    {
      id: 3,
      name: "Автокран Liebherr LTM 1050",
      type: "crane",
      registrationNumber: "М789ЕФ777",
      status: "maintenance",
      mileage: 22100,
      fuelLevel: 40,
      lastMaintenance: "2024-12-20",
      nextMaintenance: "2025-01-20",
      year: 2019,
      image: "/liebherr-mobile-crane.jpg",
    },
    {
      id: 4,
      name: "Погрузчик JCB 3CX",
      type: "loader",
      registrationNumber: "М321ГХ777",
      status: "available",
      mileage: 12300,
      fuelLevel: 95,
      lastMaintenance: "2024-11-10",
      nextMaintenance: "2025-02-10",
      year: 2022,
      image: "/jcb-backhoe-loader.png",
    },
    {
      id: 5,
      name: "Самосвал Volvo FMX",
      type: "dump-truck",
      registrationNumber: "М654ИЙ777",
      status: "available",
      mileage: 45600,
      fuelLevel: 70,
      lastMaintenance: "2024-10-25",
      nextMaintenance: "2025-01-25",
      year: 2020,
      image: "/volvo-dump-truck.jpg",
    },
  ])

  const availableVehicles = computed(() => vehicles.value.filter((v) => v.status === "available"))

  const inUseVehicles = computed(() => vehicles.value.filter((v) => v.status === "in-use"))

  const maintenanceVehicles = computed(() => vehicles.value.filter((v) => v.status === "maintenance"))

  function addVehicle(vehicle) {
    const newVehicle = {
      ...vehicle,
      id: Math.max(...vehicles.value.map((v) => v.id)) + 1,
      status: "available",
      mileage: vehicle.mileage || 0,
      fuelLevel: vehicle.fuelLevel || 100,
    }
    vehicles.value.push(newVehicle)
  }

  function updateVehicle(id, updates) {
    const index = vehicles.value.findIndex((v) => v.id === id)
    if (index !== -1) {
      vehicles.value[index] = { ...vehicles.value[index], ...updates }
    }
  }

  function deleteVehicle(id) {
    const index = vehicles.value.findIndex((v) => v.id === id)
    if (index !== -1) {
      vehicles.value.splice(index, 1)
    }
  }

  function takeVehicle(vehicleId, driverName) {
    const vehicle = vehicles.value.find((v) => v.id === vehicleId)
    if (vehicle && vehicle.status === "available") {
      vehicle.status = "in-use"
      vehicle.currentDriver = driverName
      vehicle.takenAt = new Date().toISOString()
      return true
    }
    return false
  }

  const historyStore = useHistoryStore() // Moved useHistoryStore hook to the top level

  function returnVehicle(vehicleId, returnData) {
    const vehicle = vehicles.value.find((v) => v.id === vehicleId)
    if (vehicle && vehicle.status === "in-use") {
      const driverName = vehicle.currentDriver
      const takenAt = vehicle.takenAt

      vehicle.status = "available"
      vehicle.mileage = returnData.mileage
      vehicle.fuelLevel = returnData.fuelLevel

      const currentDriver = vehicle.currentDriver
      vehicle.currentDriver = null
      vehicle.takenAt = null

      // Добавляем запись в историю
      historyStore.addRecord({
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        driverName: driverName,
        takenAt: takenAt,
        returnedAt: new Date().toISOString(),
        mileageBefore: returnData.mileageBefore,
        mileageAfter: returnData.mileage,
        fuelUsed: returnData.fuelUsed,
        notes: returnData.notes,
      })

      return true
    }
    return false
  }

  return {
    vehicles,
    availableVehicles,
    inUseVehicles,
    maintenanceVehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    takeVehicle,
    returnVehicle,
  }
})
