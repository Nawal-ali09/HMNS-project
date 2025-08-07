import express, { json, urlencoded } from 'express'
import loginMachine, { signupMachine, withConfig } from './MainMachine.js'
import { coursesMachine } from './MainMachine.js'
import { notesMachine } from './MainMachine.js'
import { resourcesMachine } from './MainMachine.js'
import { scheduleMachine } from './MainMachine.js'
import { assignmentsMachine } from './MainMachine.js'
import { todosMachine } from './MainMachine.js'
import { interpret } from 'xstate'
import cors from 'cors'

const app = express()

app.get('/', (req, res) => {
  res.send('Server is working! POST to /login or /dashboard to interact with FSM.')
})

app.use(json())
app.use(
  cors({
    origin: 'http://localhost:5173', // Allow requests from this origin (front-end)
    methods: ['GET', 'POST', 'DELETE', 'PUT'], // Allow these methods
    allowedHeaders: ['Content-Type', 'Authorization', 'Access-Control-Allow-Origin'],
  }),
)
app.use(json({ limit: '50mb' }))
app.use(urlencoded({ limit: '50mb', extended: true }))
const port = 3000

app.post('/', (req, res) => {
  const sendingFunction = (ctx) => {
    res.json(ctx)
  }

  const httpReq = req.body

  const newMachine = withConfig({
    actions: {
      sendCtx: (context) => {
        sendingFunction(context)
      },
    },
  })
  const service = interpret(newMachine)

  service.start()

  service.onTransition((state) => {
    console.log('ON STATE: ', state.value)
    console.log('NextEvents: ', state.nextEvents)
  })
  console.log('httpReq.data=', httpReq.data)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('---------------------!!! Machine STOPPED !!!---------------------')
  })
})

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`)
})

// ─── TODOS FSM ROUTE (port:3000) ─────────────────────────────
app.post('/todos', (req, res) => {
  const httpReq = req.body

  const machineWithSend = todosMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        res.json({
          success: true,
          tasks: context.tasks || [],
          error: context.errorMessage || null,
        })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  let previousStateValue = ''

  service.onTransition((state) => {
    const currentStateValue = JSON.stringify(state.value)
    if (state.changed && currentStateValue !== previousStateValue) {
      previousStateValue = currentStateValue
      console.log('TODOS STATE:', state.value)
      console.log('Next Events:', state.nextEvents)
    }
  })

  console.log('Received todos transition:', httpReq.transition)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Todos Machine STOPPED')
  })
})

// ─── ASSIGNMENTS FSM ROUTE (port:3000) ─────────────────────────────
app.post('/assignments', (req, res) => {
  const httpReq = req.body

  const machineWithSend = assignmentsMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        res.json({
          success: true,
          assignments: context.assignments || [],
          error: context.errorMessage || null,
        })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  let previousStateValue = ''

  service.onTransition((state) => {
    const currentStateValue = JSON.stringify(state.value)

    if (state.changed && currentStateValue !== previousStateValue) {
      previousStateValue = currentStateValue
      console.log('ASSIGNMENTS STATE:', state.value)
      console.log('Next Events:', state.nextEvents)
    }
  })

  console.log('Received assignments transition:', httpReq.transition)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Assignments Machine STOPPED')
  })
})

// ─── SCHEDULE FSM ROUTE (port:3000) ─────────────────────────────
app.post('/schedules', (req, res) => {
  const httpReq = req.body

  const machineWithSend = scheduleMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        res.json({
          success: true,
          events: context.events || [],
          error: context.errorMessage || null,
        })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  let previousStateValue = ''

  service.onTransition((state) => {
    const currentStateValue = JSON.stringify(state.value)

    if (state.changed && currentStateValue !== previousStateValue) {
      previousStateValue = currentStateValue
      console.log('SCHEDULE STATE:', state.value)
      console.log('Next Events:', state.nextEvents)
    }
  })

  console.log('Received schedule transition:', httpReq.transition)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Schedule Machine STOPPED')
  })
})

// ─── RESOURCES FSM ROUTE (port:3000) ─────────────────────────────
app.post('/resources', (req, res) => {
  const httpReq = req.body

  const machineWithSend = resourcesMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        res.json({
          success: true,
          resources: context.resources || [],
          error: context.errorMessage || null,
        })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  let previousStateValue = ''

  service.onTransition((state) => {
    const currentStateValue = JSON.stringify(state.value)

    if (state.changed && currentStateValue !== previousStateValue) {
      previousStateValue = currentStateValue
      console.log('RESOURCES STATE:', state.value)
      console.log('Next Events:', state.nextEvents)
    }
  })

  console.log('Received resources transition:', httpReq.transition)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Resources Machine STOPPED')
  })
})

// ───────────────────────────────
// NOTES FSM ROUTE (port:3000)
// ───────────────────────────────
app.post('/notes', (req, res) => {
  const httpReq = req.body

  const machineWithSend = notesMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        res.json({
          success: true,
          notes: context.notes || [],
          error: context.errorMessage || null,
        })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  let previousStateValue = ''

  service.onTransition((state) => {
    const currentStateValue = JSON.stringify(state.value)

    if (state.changed && currentStateValue !== previousStateValue) {
      previousStateValue = currentStateValue
      console.log('NOTES STATE:', state.value)
      console.log('Next Events:', state.nextEvents)
    }
  })

  console.log('Received notes transition:', httpReq.transition)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Notes Machine STOPPED')
  })
})

// ───────────────────────────────
// COURSES FSM ROUTE (port:3000)
// ───────────────────────────────
app.post('/courses', (req, res) => {
  const httpReq = req.body

  const machineWithSend = coursesMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        res.json({
          success: true,
          courses: context.courses || [],
          error: context.errorMessage || null,
        })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  let previousStateValue = ''

  service.onTransition((state) => {
    const currentStateValue = JSON.stringify(state.value)

    if (state.changed && currentStateValue !== previousStateValue) {
      previousStateValue = currentStateValue
      console.log('COURSES STATE:', state.value)
      console.log('Next Events:', state.nextEvents)
    }
  })

  console.log('Received courses transition:', httpReq.transition)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Courses Machine STOPPED')
  })
})

/* -------------------------------------------------
 * LOGIN  (state‑machine wrapper, port :3000)
 * ------------------------------------------------*/
app.post('/login', (req, res) => {
  const httpReq = req.body

  const machineWithSend = loginMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        const { users } = context
        res.json({
          success: users?.success ?? false,
          user: users?.user,
        })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  service.onTransition((state) => {
    console.log('LOGIN STATE: ', state.value)
    console.log('Next Events: ', state.nextEvents)
  })

  console.log('Received login data:', httpReq.data)

  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Login Machine STOPPED')
  })
})

/* -------------------------------------------------
 * SIGN‑UP  (state‑machine wrapper, port :3000)
 * ------------------------------------------------*/
app.post('/signup', (req, res) => {
  const httpReq = req.body // { transition:'SIGNUP', data:{…} }

  const machineWithSend = signupMachine.withConfig({
    actions: {
      /* sendCtx is called when SIGNUP_DB → Done / Error */
      sendCtx: (context) => {
        const { result, errorMessage } = context

        if (errorMessage) {
          return res.status(400).json({ success: false, error: errorMessage })
        }

        if (result) {
          return res.status(201).json({ success: true, ...result })
        }

        // Default response for non-data transitions like NAVIGATE_LOGIN
        return res.status(200).json({ success: true, message: 'Navigation acknowledged' })
      },
    },
  })

  const service = interpret(machineWithSend)

  service.start()

  service.onTransition((state) => {
    console.log('SIGNUP STATE:', state.value)
    console.log('Next Events:', state.nextEvents)
  })

  console.log('Received signup data:', httpReq.data)

  // Kick off FSM
  service.send({ type: httpReq.transition, value: httpReq.data })

  service.onStop(() => {
    console.log('Signup Machine STOPPED')
  })
})
