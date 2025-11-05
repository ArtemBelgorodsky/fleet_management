import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useDriversStore = defineStore('drivers', () => {
  const drivers = ref([
    {
      id: 1,
      name: 'Иванов Иван Иванович',
      licenseNumber: '1234567890',
      phone: '+7 (999) 123-45-67',
      status: 'active',
    },
    {
      id: 2,
      name: 'Петров Петр Петрович',
      licenseNumber: '0987654321',
      phone: '+7 (999) 987-65-43',
      status: 'active',
    },
    {
      id: 3,
      name: 'Сидоров Сидор Сидорович',
      licenseNumber: '1122334455',
      phone: '+7 (999) 555-44-33',
      status: 'active',
    },
    {
      id: 4,
      name: 'Кузнецов Алексей Михайлович',
      licenseNumber: '5566778899',
      phone: '+7 (999) 777-88-99',
      status: 'active',
    },
  ]);

  function getDriverByName(name) {
    return drivers.value.find((driver) => driver.name === name);
  }

  function getAvailableDrivers() {
    return drivers.value.filter((driver) => driver.status === 'active');
  }

  function addDriver(driver) {
    const newDriver = {
      ...driver,
      id: Math.max(...drivers.value.map((d) => d.id)) + 1,
      status: 'active',
    };
    drivers.value.push(newDriver);
  }

  function updateDriver(id, updates) {
    const index = drivers.value.findIndex((d) => d.id === id);
    if (index !== -1) {
      drivers.value[index] = { ...drivers.value[index], ...updates };
    }
  }

  function deleteDriver(id) {
    const index = drivers.value.findIndex((d) => d.id === id);
    if (index !== -1) {
      drivers.value.splice(index, 1);
    }
  }

  return {
    drivers,
    getDriverByName,
    getAvailableDrivers,
    addDriver,
    updateDriver,
    deleteDriver,
  };
});
