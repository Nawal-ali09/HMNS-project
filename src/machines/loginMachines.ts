// src/machines/loginMachine.js
import { createMachine } from 'xstate'

export const loginMachine = createMachine({
  id: 'login',
  initial: 'idle',
  states: {
    idle: {
      on: { SUBMIT: 'loading' },
    },
    loading: {
      on: {
        SUCCESS: 'success',
        FAILURE: 'failure',
      },
    },
    failure: {
      on: { SUBMIT: 'loading' },
    },
    success: {},
  },
})
