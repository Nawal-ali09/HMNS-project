<template>
  <main class="signup-page">
    <section class="signup-story" aria-label="HMNS student portal">
      <div class="story-brand">
        <img src="/HMNS__White_Logo.png" alt="HMNS" class="story-logo" />
      </div>

      <div class="story-content">
        <span class="story-kicker">JOIN YOUR COMMUNITY</span>
        <h1>Everything you need for<br />student success.</h1>
        <p>Create your account and keep your classes, tasks, and campus resources organized.</p>
      </div>
    </section>

    <section class="signup-panel">
      <div class="signup-card">
        <header class="signup-header">
          <img src="/Admin Logo.png" alt="HMNS" class="mobile-logo" />
          <span class="header-kicker">CREATE ACCOUNT</span>
          <h2>Start learning today</h2>
          <p>Fill in your details to set up your student profile.</p>
        </header>

        <form @submit.prevent="handleSignup" class="signup-form" novalidate>
          <div class="field-row">
            <div class="form-field">
              <label for="name">Full name</label>
              <div class="input-wrap">
                <UserRound :size="18" aria-hidden="true" />
                <input
                  id="name"
                  v-model="name"
                  type="text"
                  autocomplete="name"
                  enterkeyhint="next"
                  required
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div class="form-field">
              <label for="studentId">Student ID</label>
              <div class="input-wrap">
                <BadgeCheck :size="18" aria-hidden="true" />
                <input
                  id="studentId"
                  v-model="studentId"
                  type="text"
                  autocomplete="off"
                  enterkeyhint="next"
                  required
                  placeholder="CEN-21-001"
                />
              </div>
            </div>
          </div>

          <div class="form-field">
            <label for="email">Email address</label>
            <div class="input-wrap">
              <Mail :size="18" aria-hidden="true" />
              <input
                id="email"
                v-model="email"
                type="email"
                autocomplete="email"
                inputmode="email"
                enterkeyhint="next"
                required
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div class="form-field">
            <label for="password">Password</label>
            <div class="input-wrap">
              <LockKeyhole :size="18" aria-hidden="true" />
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                enterkeyhint="next"
                required
                placeholder="Create a strong password"
              />
              <button
                type="button"
                class="password-toggle"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" :size="18" aria-hidden="true" />
                <Eye v-else :size="18" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div class="form-field">
            <label for="confirmPassword">Confirm password</label>
            <div class="input-wrap">
              <LockKeyhole :size="18" aria-hidden="true" />
              <input
                id="confirmPassword"
                v-model="confirmPassword"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                enterkeyhint="go"
                required
                placeholder="Re-enter your password"
              />
            </div>
          </div>

          <p v-if="error" class="form-message form-message--error" role="alert">
            {{ error }}
          </p>
          <p v-if="success" class="form-message form-message--success" role="status">
            Account created successfully. Redirecting...
          </p>

          <button class="submit-button" :disabled="loading" type="submit">
            <LoaderCircle v-if="loading" :size="19" class="spinner" aria-hidden="true" />
            <span v-else>Create account</span>
            <ArrowRight v-if="!loading" :size="18" aria-hidden="true" />
          </button>
        </form>

        <p class="login-link">
          Already have an account?
          <RouterLink to="/login">Sign in</RouterLink>
        </p>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from '@lucide/vue'
import { registerUser } from '@/services/localData'

const router = useRouter()
const name = ref('')
const studentId = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')
const success = ref(false)

const strongPass = (value: string) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(value)

async function handleSignup() {
  error.value = ''
  success.value = false

  if (!name.value.trim()) {
    error.value = 'Please enter your full name.'
    return
  }
  if (!studentId.value.trim()) {
    error.value = 'Please enter your student ID.'
    return
  }
  if (!email.value.trim()) {
    error.value = 'Please enter your email address.'
    return
  }
  if (!strongPass(password.value)) {
    error.value =
      'Password must contain at least 8 characters, including upper, lower, and special characters.'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = 'The passwords do not match.'
    return
  }

  loading.value = true
  try {
    await registerUser({
      name: name.value,
      studentId: studentId.value,
      email: email.value,
      password: password.value,
    })

    success.value = true
    await router.push('/login')

    name.value = ''
    studentId.value = ''
    email.value = ''
    password.value = ''
    confirmPassword.value = ''
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Could not create your account.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.signup-page {
  min-height: 100svh;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(23rem, 44%) minmax(0, 56%);
  background: var(--color-surface);
  color: var(--color-text);
}

.signup-story {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 2.25rem clamp(2rem, 5vw, 5rem);
  color: #fff;
  background:
    radial-gradient(
      circle at 84% 80%,
      color-mix(in srgb, var(--color-brand-gold) 48%, transparent),
      transparent 30%
    ),
    radial-gradient(circle at 82% 78%, rgba(255, 255, 255, 0.13), transparent 24%),
    linear-gradient(
      145deg,
      var(--color-brand-navy) 0%,
      var(--color-brand-blue) 58%,
      color-mix(in srgb, var(--color-brand-blue) 68%, white) 100%
    );
}

.signup-story::before,
.signup-story::after {
  content: '';
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
}

.signup-story::before {
  width: 25rem;
  height: 25rem;
  right: -16rem;
  top: 20%;
}

.signup-story::after {
  width: 13rem;
  height: 13rem;
  right: -4rem;
  bottom: -5rem;
}

.story-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  position: relative;
  z-index: 1;
}

.story-logo {
  width: 12rem;
  height: 12rem;
  object-fit: contain;
  border-radius: 0;
  background: transparent;
}

.story-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 30rem;
  margin: auto 0;
  padding: 4rem 0;
}

.story-kicker,
.header-kicker {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
}

.story-kicker {
  color: color-mix(in srgb, var(--color-accent) 28%, white);
}

.story-content h1 {
  margin: 0.8rem 0 1.15rem;
  font-size: clamp(2.5rem, 4vw, 4.25rem);
  line-height: 1.04;
  letter-spacing: -0.045em;
}

.story-content > p {
  max-width: 27rem;
  margin: 0;
  color: rgba(255, 255, 255, 0.76);
  font-size: 1rem;
  line-height: 1.7;
}

.feature-list {
  display: grid;
  gap: 0.75rem;
  margin-top: 2.25rem;
}

.feature-item {
  width: min(18rem, 100%);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(8px);
}

.feature-icon {
  width: 2.35rem;
  height: 2.35rem;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}

.feature-item div {
  display: grid;
}

.feature-item strong {
  font-size: 0.8rem;
}

.feature-item small {
  color: rgba(255, 255, 255, 0.68);
  font-size: 0.68rem;
}

.signup-panel {
  display: grid;
  place-items: center;
  padding: 1.75rem 2.5rem;
  background:
    radial-gradient(circle at 100% 100%, var(--color-accent-soft), transparent 22rem),
    var(--color-surface);
}

.signup-card {
  width: min(31rem, 100%);
}

.signup-header {
  margin-bottom: 1.25rem;
  text-align: center;
}

.mobile-logo {
  display: none;
}

.header-kicker {
  color: var(--color-accent);
}

.signup-header h2 {
  margin: 0.45rem 0 0.35rem;
  font-size: clamp(1.65rem, 3vw, 2.15rem);
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.signup-header p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.signup-form {
  display: grid;
  gap: 0.85rem;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.form-field {
  display: grid;
  gap: 0.42rem;
}

.form-field label {
  color: var(--color-text-secondary);
  font-size: 0.82rem;
  font-weight: 700;
}

.input-wrap {
  height: 3rem;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.65rem;
  padding: 0 0.85rem;
  border: 1px solid var(--color-border);
  border-radius: 0.65rem;
  background: var(--color-surface);
  color: var(--color-text-muted);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.input-wrap:focus-within {
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}

.input-wrap input {
  width: 100%;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--color-text);
}

.input-wrap input::placeholder {
  color: var(--color-text-muted);
}

.password-toggle {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border: 0;
  padding: 0.25rem;
  background: transparent;
  color: var(--color-text-muted);
}

.form-message {
  margin: 0;
  padding: 0.65rem 0.85rem;
  border-radius: 0.55rem;
  font-size: 0.82rem;
  line-height: 1.45;
}

.form-message--error {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.form-message--success {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.submit-button {
  width: 100%;
  height: 3.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  border: 0;
  border-bottom: 2px solid var(--color-brand-gold);
  border-radius: 0.65rem;
  background: var(--color-accent);
  color: #fff;
  font-weight: 800;
  box-shadow: 0 0.65rem 1.5rem color-mix(in srgb, var(--color-accent) 24%, transparent);
  transition: background 160ms ease, transform 160ms ease;
}

.submit-button:hover:not(:disabled) {
  background: var(--color-accent-hover);
  transform: translateY(-1px);
}

.submit-button:disabled {
  box-shadow: none;
}

.spinner {
  animation: spin 0.8s linear infinite;
}

.login-link {
  margin: 1.15rem 0 0;
  color: var(--color-text-muted);
  text-align: center;
  font-size: 0.875rem;
}

.login-link a {
  font-weight: 800;
  text-decoration: none;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 63.99rem) {
  .signup-page {
    grid-template-columns: 1fr;
  }

  .signup-story {
    display: none;
  }

  .signup-panel {
    min-height: 100svh;
    min-height: 100dvh;
    padding:
      max(2rem, env(safe-area-inset-top))
      max(1rem, env(safe-area-inset-left))
      calc(2rem + env(safe-area-inset-bottom))
      max(1rem, env(safe-area-inset-right));
  }

  .signup-card {
    max-width: 31rem;
  }

  .mobile-logo {
    display: block;
    width: min(14rem, 100%);
    height: auto;
    object-fit: contain;
    margin-right: auto;
    margin-left: auto;
    margin-bottom: 1.25rem;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
  }
}

@media (max-width: 30rem) {
  .signup-panel {
    align-items: start;
  }

  .signup-card {
    margin-top: 0.5rem;
  }

  .field-row {
    grid-template-columns: 1fr;
  }
}
</style>
