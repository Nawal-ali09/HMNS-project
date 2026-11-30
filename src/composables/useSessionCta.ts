import { onBeforeUnmount, onMounted, ref } from 'vue'

const SESSION_KEY = 'hmns:session'

function readSession() {
  try {
    const value = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY)
    return Boolean(value?.trim() && value !== 'null' && value !== 'undefined')
  } catch {
    return false
  }
}

export function useSessionCta() {
  const signedIn = ref(readSession())
  const updateSession = () => {
    signedIn.value = readSession()
  }

  onMounted(() => {
    updateSession()
    window.addEventListener('storage', updateSession)
  })
  onBeforeUnmount(() => window.removeEventListener('storage', updateSession))

  return { signedIn, updateSession }
}
