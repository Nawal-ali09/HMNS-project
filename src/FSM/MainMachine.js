import { createMachine, assign, spawn, sendParent } from 'xstate'
export const withConfig = (options = {}) => loginMachine.withConfig(options)

function trigger(ctx, url, method, data, successEvent, errorEvent) {
  ctx.fetchSrc.send({
    type: 'FETCH2',
    value: {
      url,
      request: method,
      parameter: data,
      success: successEvent,
      failure: errorEvent,
    },
  })
}

const fetch = (url, options) =>
  import('node-fetch').then(({ default: fetch }) => fetch(url, options))

const Fetch_Machine = createMachine(
  {
    id: 'FETCH',
    initial: 'Idle',
    context: {},
    states: {
      Idle: {
        on: {
          FETCH2: {
            target: 'GetData2',
            actions: [
              'recieveUrl',
              'recieveparameter',
              'recievenexttransition',
              'recievefailuretransition',
            ],
          },
        },
      },
      GetData2: {
        invoke: {
          id: 'GetData',
          src: 'getData',
          onDone: {
            target: 'Final',
            actions: sendParent((context) => ({
              type: context.success,
              data: context.result.courses || context.result, // sends the data directly
            })),
          },
          onError: {
            target: 'Final',
            actions: sendParent((context) => ({
              type: context.failure,
              error: context.ErrorMessage,
            })),
          },
        },
      },
      Final: {
        type: 'final',
      },
    },
  },
  {
    services: {
      getData: async (context) => {
        return fetch(context.url, {
          method: context.request,
          ...(['POST', 'PUT', 'PATCH'].includes(context.request) && {
            body: JSON.stringify(context.parameters),
          }),
          headers: { 'Content-Type': 'application/json' },
        })
          .then((res) => {
            if (res.status !== 200) throw new Error(res.status)
            return res.json()
          })
          .then((data) => {
            console.log(`API Response: ${JSON.stringify(data)}`)
            if (data.success === false) {
              throw new Error(data.message || 'Invalid credentials')
            }
            context.result = data
          })

          .catch((e) => {
            context.ErrorMessage = e.message
            return Promise.reject()
          })
      },
    },
    actions: {
      recieveUrl: assign({
        url: (_ctx, e) => e.value.url,
        request: (_ctx, e) => e.value.request,
      }),
      recieveparameter: assign({
        parameters: (_ctx, e) => e.value.parameter,
      }),
      recievenexttransition: assign({
        success: (_ctx, e) => e.value.success,
      }),
      recievefailuretransition: assign({
        failure: (_ctx, e) => e.value.failure,
      }),
    },
  },
)

// ─────────────────── TODOS MACHINE ───────────────────
export const todosMachine = createMachine(
  {
    id: 'todos',
    initial: 'idle',
    context: {
      tasks: [],
      errorMessage: '',
    },
    states: {
      idle: {
        on: {
          FETCH_TASKS: 'loadingTasks',
          ADD_TASK: 'addingTask',
          TOGGLE_TASK: 'togglingTask',
          DELETE_TASK: 'deletingTask',
        },
      },

      loadingTasks: {
        entry: [
          'spawnFetch',
          (ctx) => {
            trigger(
              ctx,
              'http://localhost:5000/tasks',
              'GET',
              null,
              'FETCH_TASKS_SUCCESS',
              'TASKS_ERROR',
            )
          },
        ],
        on: {
          FETCH_TASKS_SUCCESS: {
            target: 'idle',
            actions: [
              assign({
                tasks: (_ctx, e) => e.data,
              }),
              'sendCtx',
            ],
          },
          TASKS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      addingTask: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              'http://localhost:5000/tasks',
              'POST',
              e.value,
              'ADD_TASK_SUCCESS',
              'TASKS_ERROR',
            )
          },
        ],
        on: {
          ADD_TASK_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          TASKS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      togglingTask: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/tasks/${e.value.id}`,
              'PATCH',
              { done: e.value.done },
              'TOGGLE_TASK_SUCCESS',
              'TASKS_ERROR',
            )
          },
        ],
        on: {
          TOGGLE_TASK_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          TASKS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      deletingTask: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/tasks/${e.value.id}`,
              'DELETE',
              null,
              'DELETE_TASK_SUCCESS',
              'TASKS_ERROR',
            )
          },
        ],
        on: {
          DELETE_TASK_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          TASKS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },
    },
  },
  {
    actions: {
      spawnFetch: assign({
        fetchSrc: () => spawn(Fetch_Machine),
      }),
      handleError: assign({
        errorMessage: (_ctx, e) => e.error,
      }),
      sendCtx: () => {
        console.log('✅ FSM sent todo context back to frontend.')
      },
    },
  },
)

// ─── ASSIGNMENTS FSM ─────────────────────────────
export const assignmentsMachine = createMachine(
  {
    id: 'assignments',
    initial: 'idle',
    context: {
      assignments: [],
      errorMessage: '',
    },
    states: {
      idle: {
        on: {
          FETCH_ASSIGNMENTS: 'loadingAssignments',
          ADD_ASSIGNMENT: 'addingAssignment',
          DELETE_ASSIGNMENT: 'deletingAssignment',
          UPDATE_ASSIGNMENT: 'updatingAssignment', // 👈 Add this line
        },
      },

      loadingAssignments: {
        entry: [
          'spawnFetch',
          (ctx) => {
            trigger(
              ctx,
              'http://localhost:5000/assignments',
              'GET',
              null,
              'FETCH_ASSIGNMENTS_SUCCESS',
              'ASSIGNMENTS_ERROR',
            )
          },
        ],
        on: {
          FETCH_ASSIGNMENTS_SUCCESS: {
            target: 'idle',
            actions: [
              assign({
                assignments: (_ctx, e) => e.data,
              }),
              'sendCtx',
            ],
          },
          ASSIGNMENTS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      addingAssignment: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              'http://localhost:5000/assignments',
              'POST',
              e.value,
              'ADD_ASSIGNMENT_SUCCESS',
              'ASSIGNMENTS_ERROR',
            )
          },
        ],
        on: {
          ADD_ASSIGNMENT_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          ASSIGNMENTS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      deletingAssignment: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/assignments/${e.value.id}`,
              'DELETE',
              null,
              'DELETE_ASSIGNMENT_SUCCESS',
              'ASSIGNMENTS_ERROR',
            )
          },
        ],
        on: {
          DELETE_ASSIGNMENT_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          ASSIGNMENTS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      updatingAssignment: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/assignments/${e.value.id}`,
              'PUT',
              e.value,
              'UPDATE_ASSIGNMENT_SUCCESS',
              'ASSIGNMENTS_ERROR',
            )
          },
        ],
        on: {
          UPDATE_ASSIGNMENT_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          ASSIGNMENTS_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },
    },
  },
  {
    actions: {
      spawnFetch: assign({
        fetchSrc: () => spawn(Fetch_Machine),
      }),
      handleError: assign({
        errorMessage: (_ctx, e) => e.error,
      }),
      sendCtx: () => {
        console.log('✅ FSM sent assignment context back to frontend.')
      },
    },
  },
)

// ─────────────────── SCHEDULE MACHINE ───────────────────
export const scheduleMachine = createMachine(
  {
    id: 'schedule',
    initial: 'idle',
    context: {
      events: [],
      errorMessage: '',
    },
    states: {
      idle: {
        on: {
          FETCH_EVENTS: 'loadingEvents',
          ADD_EVENT: 'addingEvent',
          DELETE_EVENT: 'deletingEvent',
        },
      },

      loadingEvents: {
        entry: [
          'spawnFetch',
          (ctx) => {
            trigger(
              ctx,
              'http://localhost:5000/events',
              'GET',
              null,
              'FETCH_EVENTS_SUCCESS',
              'SCHEDULE_ERROR',
            )
          },
        ],
        on: {
          FETCH_EVENTS_SUCCESS: {
            target: 'idle',
            actions: [
              assign({
                events: (_ctx, e) => e.data,
              }),
              'sendCtx',
            ],
          },
          SCHEDULE_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      addingEvent: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              'http://localhost:5000/events',
              'POST',
              e.value,
              'ADD_EVENT_SUCCESS',
              'SCHEDULE_ERROR',
            )
          },
        ],
        on: {
          ADD_EVENT_SUCCESS: {
            target: 'loadingEvents',
          },
          SCHEDULE_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      deletingEvent: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/events/${e.value.id}`,
              'DELETE',
              null,
              'DELETE_EVENT_SUCCESS',
              'SCHEDULE_ERROR',
            )
          },
        ],
        on: {
          DELETE_EVENT_SUCCESS: {
            target: 'loadingEvents',
          },
          SCHEDULE_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },
    },
  },
  {
    actions: {
      spawnFetch: assign({
        fetchSrc: () => spawn(Fetch_Machine),
      }),
      handleError: assign({
        errorMessage: (_ctx, e) => e.error,
      }),
      sendCtx: () => {
        console.log('✅ FSM sent context back to frontend.')
      },
    },
  },
)

// ─────────────────── RESOURCES MACHINE ───────────────────
export const resourcesMachine = createMachine(
  {
    id: 'resources',
    initial: 'idle',
    context: {
      resources: [],
      errorMessage: '',
    },
    states: {
      idle: {
        on: {
          FETCH_RESOURCES: 'loadingResources',
          ADD_RESOURCE: 'addingResource',
          DELETE_RESOURCE: 'deletingResource',
        },
      },

      loadingResources: {
        entry: [
          'spawnFetch',
          (ctx) => {
            trigger(
              ctx,
              'http://localhost:5000/resources',
              'GET',
              null,
              'FETCH_RESOURCES_SUCCESS',
              'RESOURCES_ERROR',
            )
          },
        ],
        on: {
          FETCH_RESOURCES_SUCCESS: {
            target: 'idle',
            actions: [
              assign({
                resources: (_ctx, e) => e.data,
              }),
              'sendCtx',
            ],
          },
          RESOURCES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      addingResource: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              'http://localhost:5000/resources',
              'POST',
              e.value,
              'ADD_RESOURCE_SUCCESS',
              'RESOURCES_ERROR',
            )
          },
        ],
        on: {
          ADD_RESOURCE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          RESOURCES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      deletingResource: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/resources/${e.value.id}`,
              'DELETE',
              null,
              'DELETE_RESOURCE_SUCCESS',
              'RESOURCES_ERROR',
            )
          },
        ],
        on: {
          DELETE_RESOURCE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          RESOURCES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },
    },
  },
  {
    actions: {
      spawnFetch: assign({
        fetchSrc: () => spawn(Fetch_Machine),
      }),
      handleError: assign({
        errorMessage: (_ctx, e) => e.error,
      }),
      sendCtx: () => {
        console.log('✅ FSM sent resource context back to frontend.')
      },
    },
  },
)

/* ─────────────────── NOTES MACHINE ─────────────────── */
export const notesMachine = createMachine(
  {
    id: 'notes',
    initial: 'idle',
    context: {
      notes: [],
      errorMessage: '',
    },
    states: {
      idle: {
        on: {
          FETCH_NOTES: 'loadingNotes',
          ADD_NOTE: 'addingNote',
          UPDATE_NOTE: 'updatingNote',
          DELETE_NOTE: 'deletingNote',
        },
      },

      loadingNotes: {
        entry: [
          'spawnFetch',
          (ctx) => {
            trigger(
              ctx,
              'http://localhost:5000/notes',
              'GET',
              null,
              'FETCH_NOTES_SUCCESS',
              'NOTES_ERROR',
            )
          },
        ],
        on: {
          FETCH_NOTES_SUCCESS: {
            target: 'idle',
            actions: [
              assign({
                notes: (_ctx, e) => e.data,
              }),
              'sendCtx',
            ],
          },
          NOTES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      addingNote: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              'http://localhost:5000/notes',
              'POST',
              e.value,
              'ADD_NOTE_SUCCESS',
              'NOTES_ERROR',
            )
          },
        ],
        on: {
          ADD_NOTE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          NOTES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      updatingNote: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            if (!e.value || !e.value.id) {
              console.error('❌ Invalid update event:', e)
              return
            }
            trigger(
              ctx,
              `http://localhost:5000/notes/${e.value.id}`,
              'PUT',
              {
                title: e.value.title,
                content: e.value.content,
              },
              'UPDATE_NOTE_SUCCESS',
              'NOTES_ERROR',
            )
          },
        ],
        on: {
          UPDATE_NOTE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          NOTES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      deletingNote: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/notes/${e.value.id}`,
              'DELETE',
              null,
              'DELETE_NOTE_SUCCESS',
              'NOTES_ERROR',
            )
          },
        ],
        on: {
          DELETE_NOTE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          NOTES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },
    },
  },
  {
    actions: {
      spawnFetch: assign({
        fetchSrc: () => spawn(Fetch_Machine),
      }),
      handleError: assign({
        errorMessage: (_ctx, e) => e.error,
      }),
      sendCtx: () => {
        console.log('✅ FSM sent notes context back to frontend.')
      },
    },
  },
)

/* ─────────────────── COURSES MACHINE ─────────────────── */
export const coursesMachine = createMachine(
  {
    id: 'courses',
    initial: 'idle',
    context: {
      courses: [],
      errorMessage: '',
    },
    states: {
      idle: {
        on: {
          FETCH_COURSES: 'loadingCourses',
          ADD_COURSE: 'addingCourse',
          UPDATE_COURSE: 'updatingCourse',
          DELETE_COURSE: 'deletingCourse',
        },
      },

      loadingCourses: {
        entry: [
          'spawnFetch',
          (ctx) => {
            trigger(
              ctx,
              'http://localhost:5000/courses',
              'GET',
              null,
              'FETCH_COURSES_SUCCESS',
              'COURSES_ERROR',
            )
          },
        ],
        on: {
          FETCH_COURSES_SUCCESS: {
            target: 'idle',
            actions: [
              assign({
                courses: (_ctx, e) => e.data,
              }),
              'sendCtx',
            ],
          },
          COURSES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      addingCourse: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              'http://localhost:5000/courses',
              'POST',
              e.value,
              'ADD_COURSE_SUCCESS',
              'COURSES_ERROR',
            )
          },
        ],
        on: {
          ADD_COURSE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          COURSES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      updatingCourse: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            console.log('🟡 Updating course - event value:', e.value)

            if (!e.value || !e.value.id) {
              console.error('❌ Invalid event data for update:', e)
              return
            }

            trigger(
              ctx,
              `http://localhost:5000/courses/${e.value.id}`,
              'PUT',
              {
                title: e.value.title,
                instructor: e.value.instructor,
                progress: e.value.progress,
              },
              'UPDATE_COURSE_SUCCESS',
              'COURSES_ERROR',
            )
          },
        ],
        on: {
          UPDATE_COURSE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          COURSES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },

      deletingCourse: {
        entry: [
          'spawnFetch',
          (ctx, e) => {
            trigger(
              ctx,
              `http://localhost:5000/courses/${e.value.id}`,
              'DELETE',
              null,
              'DELETE_COURSE_SUCCESS',
              'COURSES_ERROR',
            )
          },
        ],
        on: {
          DELETE_COURSE_SUCCESS: {
            target: 'idle',
            actions: ['sendCtx'],
          },
          COURSES_ERROR: {
            target: 'idle',
            actions: ['handleError', 'sendCtx'],
          },
        },
      },
    },
  },
  {
    actions: {
      spawnFetch: assign({
        fetchSrc: () => spawn(Fetch_Machine),
      }),
      handleError: assign({
        errorMessage: (_ctx, e) => e.error,
      }),
      sendCtx: () => {
        console.log('✅ FSM sent context back to frontend.')
      },
    },
  },
)

/* ─────────────────── LOGIN MACHINE ─────────────────── */
const loginMachine = createMachine(
  {
    id: 'login',
    initial: 'Authenticated',
    context: {},
    states: {
      Authenticated: {
        on: {
          LOGIN: {
            target: 'LOGIN_DB',
            actions: assign({
              email: (_ctx, e) => e.value.email,
              password: (_ctx, e) => e.value.password,
            }),
          },
          NAVIGATE_SIGNUP: {
            target: 'NavigatingToSignup',
            actions: () => console.log('➡️ Navigating to signup page...'),
          },
        },
      },
      LOGIN_DB: {
        entry: [
          'spawnFetch',
          (context) => {
            console.log(context, 'Working :0')
            trigger(
              context,
              'http://localhost:5000/login',
              'POST',
              {
                email: context.email,
                password: context.password,
              },
              'FETCH_SUCCESS',
              'Error',
            )
          },
        ],
        on: {
          FETCH_SUCCESS: {
            actions: [
              assign({
                users: (_ctx, e) => e.data,
              }),
              'sendCtx',
            ],
            target: 'LoggedIn',
          },
          Error: {
            actions: ['receiveMessage', 'sendCtx'],
            target: 'Authenticated',
          },
        },
      },
      LoggedIn: {
        type: 'final',
      },
      NavigatingToSignup: {
        type: 'final', // or a transient state if you want it to stop
        entry: 'sendCtx',
      },
    },
  },
  {
    actions: {
      spawnFetch: assign({
        fetchSrc: () => spawn(Fetch_Machine),
      }),
      receiveMessage: assign({
        errorMessage: (_ctx, e) => console.log(e.ErrorMessage),
      }),
      sendCtx: () => {
        console.log('🧠 NAVIGATE_SIGNUP transition acknowledged by FSM.')
      },
    },
  },
)

/* ─────────────────── SIGN‑UP MACHINE ─────────────────── */
const signupMachine = createMachine(
  {
    id: 'signup',
    initial: 'Idle',
    context: {},
    states: {
      Idle: {
        on: {
          SIGNUP: {
            target: 'SIGNUP_DB',
            actions: assign({
              name: (_, e) => e.value.name,
              studentId: (_, e) => e.value.studentId,
              email: (_, e) => e.value.email,
              password: (_, e) => e.value.password,
            }),
          },
          NAVIGATE_LOGIN: {
            target: 'NavigatingToLogin',
            actions: () => console.log('⬅️ Navigating to login page...'),
          },
        },
      },
      SIGNUP_DB: {
        entry: [
          'spawnFetch',
          (ctx) =>
            trigger(
              ctx,
              'http://localhost:5000/signup', // backend_server route
              'POST',
              {
                name: ctx.name,
                studentId: ctx.studentId,
                email: ctx.email,
                password: ctx.password,
              },
              'FETCH_SUCCESS',
              'Error',
            ),
        ],
        on: {
          FETCH_SUCCESS: {
            actions: [assign({ result: (_c, e) => e.result }), 'sendCtx'],
            target: 'Done',
          },
          Error: {
            actions: ['receiveMessage', 'sendCtx'],
            target: 'Idle',
          },
        },
      },
      NavigatingToLogin: {
        type: 'final',
        entry: 'sendCtx', // so the server replies
      },
      Done: { type: 'final' },
    },
  },
  {
    actions: {
      spawnFetch: assign({ fetchSrc: () => spawn(Fetch_Machine) }),
      receiveMessage: assign({ errorMessage: (_c, e) => console.log(e.ErrorMessage) }),
      sendCtx: () => {
        console.log('🧠 NAVIGATE_LOGIN transition handled by signupMachine.')
      },
    },
  },
)

export { loginMachine, signupMachine }
export default loginMachine // keep this default for backward‑compat
