<template>
  <div class="login-page">
    <form @submit.prevent="handleLogin" class="login-form">
      <!-- logo -->
      <img src="/Admin Logo.png" alt="Logo" class="logo" />

      <h2>Student Login Panel</h2>

      <div class="form-group">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" required placeholder="you@example.com" />
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          placeholder="********"
          pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}"
          title="Password must be at least 8 characters and include 1 lowercase, 1 uppercase, and 1 special character"
        />
      </div>

      <button :disabled="loading" type="submit">
        {{ loading ? 'Logging in…' : 'Login' }}
      </button>

      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="success" class="success-msg">✅ Login Successful!</p>

      <p class="signup-link">
        Don’t have an account?
        <a href="#" @click.prevent="goToSignup">Sign up here</a>
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const success = ref(false)

// Express state‑server endpoint
const API = 'http://localhost:3000/login'

// Strong password validation
const validPassword = (pw: string) => /(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}/.test(pw)

async function handleLogin() {
  error.value = ''
  success.value = false

  // client‑side checks
  if (!validPassword(password.value)) {
    error.value =
      'Password must be at least 8 characters and include lower, upper & special characters.'
    return
  }

  loading.value = true

  try {
    const { data } = await axios.post(API, {
      transition: 'LOGIN',
      data: {
        email: email.value.trim().toLowerCase(),
        password: password.value,
      },
    })

    if (data.success) {
      success.value = true
      alert('✅ Successfully Logged In!')
      router.push('/dashboard')
    } else {
      error.value = '❌ Invalid email or password.'
    }
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.response) {
        error.value = `Server error: ${err.response.data?.error || 'Unexpected error'}`
      } else if (err.request) {
        error.value = '❌ Server not reachable. Please check if backend is running.'
      } else {
        error.value = '❌ An unexpected error occurred.'
      }
    } else {
      error.value = '❌ An unexpected error occurred.'
    }
    console.error('Login error:', err)
  } finally {
    loading.value = false
  }
}

async function goToSignup() {
  try {
    await axios.post('http://localhost:3000/login', {
      transition: 'NAVIGATE_SIGNUP',
      data: {}, // no payload needed
    })
    router.push('/signup') // move only after FSM acknowledged it
  } catch (err) {
    console.error('⚠️ Failed to send NAVIGATE_SIGNUP transition:', err)
  }
}
</script>

<style scoped>
.success-msg {
  color: green;
  margin-top: 1rem;
  font-weight: bold;
}

.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh; /* full height of the viewport */
  background-image: linear-gradient(45deg, #003092, #176bb4, #f69513);
  background-size: 300% 300%;
  animation: gradientMove 8s ease-in-out infinite;
}
@keyframes gradientMove {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.login-form {
  background: rgb(255, 255, 255);
  padding-top: 2rem;
  padding-right: 3.3rem;
  padding-left: 1.85rem;
  padding-bottom: 1rem;
  border-radius: 8px;
  width: 20%;
  max-width: 400px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  justify-content: center;
}

.logo {
  width: 180px;
  height: auto;
  margin-bottom: 0.1rem;
  margin-left: 0.5rem;
}

.form-group {
  margin-bottom: 1rem;
  text-align: left;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #000000;
}

input {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

input:focus {
  border-color: #003092;
  outline: none;
  background-color: #ebf2ff;
}

button {
  width: 100%;
  padding: 0.75rem;
  margin-left: 0.76rem;
  font-size: 1rem;
  font-weight: 700;
  background: #003092;
  border: none;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
  align-content: center;
}

button:hover {
  background: #ffffff;
  color: #003092;
}

.error {
  color: #e3342f;
  margin-top: 1rem;
  text-align: center;
}

h2 {
  color: #000000;
  margin-bottom: 1rem;
  font-family: sans-serif;
}

.signup-link {
  margin-top: 1rem;
  font-size: 0.9rem;
  color: #000;
  margin-left: 1.5rem;
}

.signup-link a {
  color: #003092;
  text-decoration: underline;
  font-weight: 600;
  cursor: pointer;
}

.signup-link a:hover {
  color: #001f5c;
}

h1,
h2,
h3 {
  font-family: 'Poppins', sans-serif;
  font-weight: 700;
}
p,
label,
input,
button {
  font-family: 'Roboto', sans-serif;
}

h2 {
  margin-left: 0.8rem;
}
</style>
