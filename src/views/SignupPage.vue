<template>
  <div class="signup-page">
    <form @submit.prevent="handleSignup" class="signup-form">
      <!-- logo -->
      <img src="/Admin Logo.png" alt="Logo" class="logo" />

      <h2>Student Sign‑Up Panel</h2>

      <!-- Full name -->
      <div class="form-group">
        <label for="name">Full Name</label>
        <input id="name" v-model="name" type="text" required placeholder="John Doe" />
      </div>

      <!-- Student ID -->
      <div class="form-group">
        <label for="studentId">Student ID</label>
        <input id="studentId" v-model="studentId" type="text" required placeholder="CEN‑21‑001" />
      </div>

      <!-- Email -->
      <div class="form-group">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" required placeholder="you@example.com" />
      </div>

      <!-- Password -->
      <div class="form-group">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          placeholder="********"
          pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}"
          title="At least 8 chars, 1 lowercase, 1 uppercase, 1 special char"
        />
      </div>

      <!-- Confirm -->
      <div class="form-group">
        <label for="confirm">Confirm Password</label>
        <input
          id="confirm"
          v-model="confirmPassword"
          type="password"
          required
          placeholder="********"
        />
      </div>

      <button :disabled="loading" type="submit">
        {{ loading ? 'Saving…' : 'Sign Up' }}
      </button>

      <p v-if="error" class="error">{{ error }}</p>

      <p class="login-link">
        Already have an account?
        <a href="#" @click.prevent="goToLogin">Log in here</a>
      </p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'

/*  state‑server endpoint (FSM layer)  */
const API = 'http://localhost:3000/signup'

/* form refs */
const name = ref('')
const studentId = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

/* ui refs */
const loading = ref(false)
const error = ref('')

/* helpers */
const strongPass = (p: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(p)

/* main submit */
async function handleSignup() {
  error.value = ''

  /** client‑side checks */
  if (!strongPass(password.value)) {
    error.value = 'Password must be at least 8 characters and include upper, lower & special.'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.'
    return
  }

  loading.value = true
  try {
    /*  POST   http://localhost:3000/signup   via signupMachine */
    await axios.post(API, {
      transition: 'SIGNUP',
      data: {
        name: name.value,
        studentId: studentId.value,
        email: email.value,
        password: password.value, // 🔒  plaintext only in dev
      },
    })

    alert('Sign‑up successful!')
    /* e.g. router.push('/login') */

    /* clear form */
    name.value = ''
    studentId.value = ''
    email.value = ''
    password.value = ''
    confirmPassword.value = ''
  } catch (e) {
    error.value = '❌ Could not create account. Is the state server on port 3000?'
    console.error(e)
  } finally {
    loading.value = false
  }
}

import { useRouter } from 'vue-router'
const router = useRouter()

async function goToLogin() {
  try {
    await axios.post('http://localhost:3000/signup', {
      transition: 'NAVIGATE_LOGIN',
      data: {},
    })
    router.push('/login')
  } catch (err) {
    console.error('Navigation transition failed:', err)
  }
}
</script>

<style scoped>
.signup-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 110vh; /* full height of the viewport */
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
.signup-form {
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
  color: #000;
}

input {
  width: 100%;
  padding: 0.5rem 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

input:focus {
  border-color: #003092;
  outline: none;
  background: #ebf2ff;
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
  background: #fff;
  color: #003092;
}

.error {
  color: #e3342f;
  margin-top: 1rem;
  text-align: center;
}

h2 {
  color: #000;
  margin-bottom: 1rem;
  font-family: sans-serif;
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

.login-link {
  margin-top: 1rem;
  font-size: 0.9rem;
  color: #000;
  margin-left: 1.5rem;
}

.login-link a {
  color: #003092;
  text-decoration: none;
  font-weight: 600;
}

.login-link a:hover {
  text-decoration: underline;
}

h2 {
  margin-left: 0.8rem;
}
</style>
