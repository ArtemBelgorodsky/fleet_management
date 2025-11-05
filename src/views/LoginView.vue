<template>
  <div class="login-container">
    <div class="container">
      <div class="row justify-content-center align-items-center min-vh-100">
        <div class="col-md-5">
          <div class="card card-custom shadow-lg">
            <div class="card-body p-5">
              <div class="text-center mb-4">
                <Truck :size="64" class="text-primary mb-3" />
                <h2 class="fw-bold">ООО Стройбат</h2>
                <p class="text-muted">Система управления парком спецтехники</p>
              </div>

              <form @submit.prevent="handleLogin">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Логин</label>
                  <div class="input-group">
                    <span class="input-group-text bg-light border-end-0">
                      <User :size="20" />
                    </span>
                    <input
                      v-model="username"
                      type="text"
                      class="form-control form-control-custom border-start-0"
                      placeholder="Введите логин"
                      required
                    />
                  </div>
                </div>

                <div class="mb-4">
                  <label class="form-label fw-semibold">Пароль</label>
                  <div class="input-group">
                    <span class="input-group-text bg-light border-end-0">
                      <Lock :size="20" />
                    </span>
                    <input
                      v-model="password"
                      type="password"
                      class="form-control form-control-custom border-start-0"
                      placeholder="Введите пароль"
                      required
                    />
                  </div>
                </div>

                <div v-if="error" class="alert alert-danger" role="alert">
                  <AlertCircle :size="20" class="me-2" />
                  {{ error }}
                </div>

                <button type="submit" class="btn btn-primary-custom w-100 py-3">
                  <LogIn :size="20" class="me-2" />
                  Войти в систему
                </button>
              </form>

              <div class="mt-4 p-3 bg-light rounded">
                <p class="mb-2 fw-semibold text-center">Тестовые учетные данные:</p>
                <div class="small">
                  <div class="mb-2">
                    <strong>Администратор:</strong> admin / admin123
                  </div>
                  <div>
                    <strong>Водитель:</strong> driver / driver123
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { Truck, User, Lock, LogIn, AlertCircle } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')
const error = ref('')

function handleLogin() {
  error.value = ''
  
  const success = authStore.login(username.value, password.value)
  
  if (success) {
    if (authStore.user.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/driver')
    }
  } else {
    error.value = 'Неверный логин или пароль'
  }
}
</script>

<style scoped>
.login-container {
  background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
  min-height: 100vh;
}

.input-group-text {
  border: 2px solid #e2e8f0;
  border-right: none;
}

.form-control.border-start-0 {
  border-left: none;
}

.form-control:focus + .input-group-text,
.input-group-text + .form-control:focus {
  border-color: var(--primary-color);
}
</style>
