<template>
  <main class="login-page">
    <section class="login-story" aria-label="HMNS student portal">
      <div class="story-brand">
        <img src="/HMNS__White_Logo.png" alt="HMNS" class="story-logo" />
      </div>

      <div class="story-content">
        <span class="story-kicker">WELCOME BACK</span>
        <h1>Continue your<br />learning journey.</h1>
        <p>Access your courses, assignments, schedule, and campus resources in one place.</p>
      </div>
    </section>

    <section class="login-panel">
      <div class="login-card">
        <header class="login-header">
          <img src="/Admin Logo.png" alt="HMNS" class="mobile-logo" />
          <span class="header-kicker">STUDENT PORTAL</span>
          <h2>Sign in to your account</h2>
          <p>Enter your details to continue.</p>
        </header>

        <form @submit.prevent="handleLogin" class="login-form" novalidate>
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
            <div class="label-row">
              <label for="password">Password</label>
              <button type="button" class="text-button" @click="showForgotPassword">
                Forgot password?
              </button>
            </div>
            <div class="input-wrap">
              <LockKeyhole :size="18" aria-hidden="true" />
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                enterkeyhint="go"
                required
                placeholder="Enter your password"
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

          <label class="remember-row">
            <input v-model="rememberMe" type="checkbox" />
            <span>Keep me signed in</span>
          </label>

          <p v-if="error" class="form-message form-message--error" role="alert">
            {{ error }}
          </p>
          <p v-if="success" class="form-message form-message--success" role="status">
            Login successful. Redirecting...
          </p>

          <button class="submit-button" :disabled="loading" type="submit">
            <LoaderCircle v-if="loading" :size="19" class="spinner" aria-hidden="true" />
            <span v-else>Sign in</span>
            <ArrowRight v-if="!loading" :size="18" aria-hidden="true" />
          </button>
        </form>

        <p class="signup-link">
          New to HMNS? <RouterLink to="/signup">Create an account</RouterLink>
          <!-- <label class="highlight-text">Contact the portal administrator</label> -->
        </p>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from '@lucide/vue'
import { authenticateUser } from '@/services/localData'

const router = useRouter()
const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')
const success = ref(false)

const validPassword = (pw: string) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(pw)

async function handleLogin() {
  error.value = ''
  success.value = false

  if (!email.value.trim()) {
    error.value = 'Please enter your email address.'
    return
  }
  if (!validPassword(password.value)) {
    error.value = 'Password must contain at least 8 characters, including upper, lower, and special characters.'
    return
  }

  loading.value = true
  try {
    if (await authenticateUser(email.value.trim(), password.value)) {
      success.value = true
      await router.push('/dashboard')
    } else {
      error.value = 'The email or password you entered is incorrect.'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unable to sign in right now.'
  } finally {
    loading.value = false
  }
}

function showForgotPassword() {
  error.value = 'Please contact the portal administrator to reset your password.'
}
</script>

<style scoped>
.highlight-text {
  color: var(--color-accent);
  font-weight: 700;
  cursor: pointer;
}

.login-page {
  min-height: 100svh;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(23rem, 44%) minmax(0, 56%);
  background: var(--color-surface);
  color: var(--color-text);
}

.login-story {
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

.login-story::before,
.login-story::after {
  content: '';
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
}

.login-story::before {
  width: 25rem;
  height: 25rem;
  right: -16rem;
  top: 20%;
}

.login-story::after {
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
  padding: 0;
}

.story-brand div {
  display: grid;
  line-height: 1.15;
}

.story-brand strong {
  font-size: 1.05rem;
  letter-spacing: 0.04em;
}

.story-brand span {
  margin-top: 0.2rem;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.75rem;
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

.story-cards {
  display: flex;
  gap: 0.75rem;
  margin-top: 2.25rem;
}

.mini-card {
  min-width: 11.5rem;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(8px);
}

.mini-card--primary {
  background: #fff;
  color: var(--color-accent-hover);
}

.mini-card-icon {
  display: grid;
  place-items: center;
  width: 2.35rem;
  height: 2.35rem;
  border-radius: 50%;
  background: var(--color-accent-soft);
  font-size: 0.78rem;
  font-weight: 800;
}

.mini-card div {
  display: grid;
}

.mini-card small {
  color: inherit;
  opacity: 0.68;
  font-size: 0.65rem;
}

.mini-card strong {
  font-size: 0.78rem;
}

.activity-dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: color-mix(in srgb, var(--color-accent) 65%, white);
  box-shadow: 0 0 0 0.35rem color-mix(in srgb, var(--color-accent) 18%, transparent);
}

.login-panel {
  display: grid;
  place-items: center;
  padding: 2.5rem;
  background:
    radial-gradient(circle at 100% 100%, var(--color-accent-soft), transparent 22rem),
    var(--color-surface);
}

.login-card {
  width: min(27rem, 100%);
}

.login-header {
  margin-bottom: 2rem;
  text-align: center;
}

.mobile-logo {
  display: none;
}

.header-kicker {
  color: var(--color-accent);
}

.login-header h2 {
  margin: 0.5rem 0 0.45rem;
  font-size: clamp(1.75rem, 3vw, 2.25rem);
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.login-header p {
  margin: 0;
  color: var(--color-text-muted);
}

.login-form {
  display: grid;
  gap: 1.15rem;
}

.form-field {
  display: grid;
  gap: 0.5rem;
}

.form-field label {
  color: var(--color-text-secondary);
  font-size: 0.875rem;
  font-weight: 700;
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.text-button {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--color-accent);
  font-size: 0.8rem;
  font-weight: 700;
}

.input-wrap {
  height: 3.25rem;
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

.remember-row {
  display: flex;
  align-items: center;
  width: fit-content;
  gap: 0.55rem;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
}

.remember-row input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--color-accent);
}

.form-message {
  margin: 0;
  padding: 0.75rem 0.85rem;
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

.signup-link {
  margin: 1.5rem 0 0;
  color: var(--color-text-muted);
  text-align: center;
  font-size: 0.875rem;
}

.signup-link a {
  font-weight: 800;
  text-decoration: none;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 63.99rem) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-story {
    display: none;
  }

  .login-panel {
    min-height: 100svh;
    min-height: 100dvh;
    padding:
      max(2rem, env(safe-area-inset-top))
      max(1rem, env(safe-area-inset-left))
      calc(2rem + env(safe-area-inset-bottom))
      max(1rem, env(safe-area-inset-right));
  }

  .login-card {
    max-width: 28rem;
  }

  .mobile-logo {
    display: block;
    width: min(14rem, 100%);
    height: auto;
    object-fit: contain;
    margin-right: auto;
    margin-left: auto;
    margin-bottom: 1.5rem;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
  }
}

@media (max-width: 30rem) {
  .login-panel {
    align-items: start;
  }

  .login-card {
    margin-top: 1rem;
  }
}
</style>
