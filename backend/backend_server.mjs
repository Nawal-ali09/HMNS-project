import express from 'express'
import mysql from 'mysql2/promise'
import cors from 'cors'

const app = express()
const PORT = 5000

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

let db

async function startServer() {
  db = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'admin',
    database: 'HNMS_LMS_db',
  })

  console.log('✅ MySQL Connected!')

  /**
   * -------------------------------
   * TO DO LIST ROUTES
   * -------------------------------
   */

  app.get('/tasks', async (req, res) => {
    const [rows] = await db.query('SELECT * FROM Tasks ORDER BY createdAt DESC')
    res.json(rows)
  })

  app.post('/tasks', async (req, res) => {
    const { text } = req.body
    if (!text) return res.status(400).json({ error: 'Task text is required' })
    const [result] = await db.query('INSERT INTO Tasks (text) VALUES (?)', [text])
    const [newTask] = await db.query('SELECT * FROM Tasks WHERE id = ?', [result.insertId])
    res.status(201).json(newTask[0])
  })

  app.patch('/tasks/:id', async (req, res) => {
    const { id } = req.params
    const { done } = req.body
    await db.query('UPDATE Tasks SET done = ? WHERE id = ?', [done, id])
    const [updated] = await db.query('SELECT * FROM Tasks WHERE id = ?', [id])
    res.json(updated[0])
  })

  app.delete('/tasks/:id', async (req, res) => {
    const { id } = req.params
    await db.query('DELETE FROM Tasks WHERE id = ?', [id])
    res.sendStatus(204)
  })

  /**
   * -------------------------------
   * ASSIGNMENTS ROUTES
   * -------------------------------
   */

  // Get all assignments
  app.get('/assignments', async (req, res) => {
    try {
      const [rows] = await db.query('SELECT * FROM Assignments ORDER BY dueDate ASC')
      res.json(rows)
    } catch (err) {
      console.error('❌ Error fetching assignments:', err)
      res.status(500).json({ error: 'Failed to fetch assignments' })
    }
  })

  // Add new assignment
  app.post('/assignments', async (req, res) => {
    const { title, course, dueDate, status } = req.body
    try {
      const [result] = await db.query(
        'INSERT INTO Assignments (title, course, dueDate, status) VALUES (?, ?, ?, ?)',
        [title, course, dueDate, status],
      )
      res.status(201).json({ id: result.insertId })
    } catch (err) {
      console.error('❌ Error creating assignment:', err)
      res.status(500).json({ error: 'Failed to create assignment' })
    }
  })

  // Update assignment
  app.put('/assignments/:id', async (req, res) => {
    const { id } = req.params
    const { title, course, dueDate, status } = req.body
    try {
      await db.query(
        'UPDATE Assignments SET title = ?, course = ?, dueDate = ?, status = ? WHERE id = ?',
        [title, course, dueDate, status, id],
      )
      res.sendStatus(200)
    } catch (err) {
      console.error('❌ Error updating assignment:', err)
      res.status(500).json({ error: 'Failed to update assignment' })
    }
  })

  // Delete assignment
  app.delete('/assignments/:id', async (req, res) => {
    const { id } = req.params
    try {
      await db.query('DELETE FROM Assignments WHERE id = ?', [id])
      res.sendStatus(204)
    } catch (err) {
      console.error('❌ Error deleting assignment:', err)
      res.status(500).json({ error: 'Failed to delete assignment' })
    }
  })

  /**
   * -------------------------------
   * SCHEDULE ROUTES
   * -------------------------------
   */

  // Get all events
  app.get('/events', async (req, res) => {
    const [rows] = await db.query('SELECT * FROM Events ORDER BY start')
    res.json(rows)
  })

  // Add event
  app.post('/events', async (req, res) => {
    const { title, start, end } = req.body
    const [result] = await db.query('INSERT INTO Events (title, start, end) VALUES (?, ?, ?)', [
      title,
      start,
      end,
    ])
    const [newEvent] = await db.query('SELECT * FROM Events WHERE id = ?', [result.insertId])
    res.status(201).json(newEvent[0])
  })

  // Delete event
  app.delete('/events/:id', async (req, res) => {
    const { id } = req.params
    await db.query('DELETE FROM Events WHERE id = ?', [id])
    res.sendStatus(204)
  })

  /**
   * -------------------------------
   * RESOURCES ROUTES
   * -------------------------------
   */

  // Get all PDFs (IDs + Names)
  app.get('/resources', async (req, res) => {
    const [rows] = await db.query('SELECT id, name FROM Resources')
    const files = rows.map((file) => ({
      id: file.id,
      name: file.name,
      url: `http://localhost:${PORT}/resources/${file.id}`,
    }))
    res.json(files)
  })

  // Upload a new PDF
  app.post('/resources', async (req, res) => {
    const { name, data } = req.body
    if (!name || !data) return res.status(400).json({ error: 'Missing name or data' })

    try {
      const buffer = Buffer.from(data.split(',')[1], 'base64') // Remove base64 header
      await db.query('INSERT INTO Resources (name, data) VALUES (?, ?)', [name, buffer])
      res.sendStatus(201)
    } catch (err) {
      console.error('❌ Error uploading resource:', err)
      res.status(500).json({ error: 'Failed to save PDF' })
    }
  })

  // Serve PDF by ID
  app.get('/resources/:id', async (req, res) => {
    const { id } = req.params
    const [rows] = await db.query('SELECT name, data FROM Resources WHERE id = ?', [id])
    if (rows.length === 0) return res.sendStatus(404)

    const file = rows[0]
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `inline; filename="${file.name}"`)
    res.send(file.data)
  })

  // Delete PDF by ID
  app.delete('/resources/:id', async (req, res) => {
    const { id } = req.params
    await db.query('DELETE FROM Resources WHERE id = ?', [id])
    res.sendStatus(204)
  })

  /**
   * -------------------------------
   * NOTES ROUTES
   * -------------------------------
   */

  app.get('/notes', async (req, res) => {
    try {
      const [rows] = await db.query('SELECT * FROM Notes ORDER BY id')
      res.json(rows)
    } catch (err) {
      console.error('❌ Error fetching notes:', err)
      res.status(500).json({ error: 'Failed to fetch notes' })
    }
  })

  app.post('/notes', async (req, res) => {
    const { title, content } = req.body
    try {
      const [result] = await db.query('INSERT INTO Notes (title, content) VALUES (?, ?)', [
        title,
        content,
      ])
      const [newNote] = await db.query('SELECT * FROM Notes WHERE id = ?', [result.insertId])
      res.status(201).json(newNote[0])
    } catch (err) {
      console.error('❌ Error creating note:', err)
      res.status(500).json({ error: 'Failed to create note' })
    }
  })

  app.put('/notes/:id', async (req, res) => {
    const { id } = req.params
    const { title, content } = req.body
    try {
      await db.query('UPDATE Notes SET title = ?, content = ? WHERE id = ?', [title, content, id])
      res.sendStatus(200)
    } catch (err) {
      console.error('❌ Error updating note:', err)
      res.status(500).json({ error: 'Failed to update note' })
    }
  })

  app.delete('/notes/:id', async (req, res) => {
    const { id } = req.params
    try {
      await db.query('DELETE FROM Notes WHERE id = ?', [id])
      res.sendStatus(204)
    } catch (err) {
      console.error('❌ Error deleting note:', err)
      res.status(500).json({ error: 'Failed to delete note' })
    }
  })

  // ─── COURSES ROUTES ───────────────────────────────────────────────

  // Get all courses
  app.get('/courses', async (req, res) => {
    try {
      const [rows] = await db.query('SELECT * FROM Courses ORDER BY id DESC')
      res.json(rows)
    } catch (err) {
      console.error('❌ Error fetching courses:', err)
      res.status(500).json({ error: 'Failed to fetch courses' })
    }
  })

  // Add new course
  app.post('/courses', async (req, res) => {
    const { title, instructor, progress } = req.body
    try {
      const [result] = await db.query(
        'INSERT INTO Courses (title, instructor, progress) VALUES (?, ?, ?)',
        [title, instructor, progress],
      )
      res.status(201).json({ id: result.insertId })
    } catch (err) {
      console.error('❌ Error adding course:', err)
      res.status(500).json({ error: 'Failed to add course' })
    }
  })

  // Update course
  app.put('/courses/:id', async (req, res) => {
    const { id } = req.params
    const { title, instructor, progress } = req.body

    console.log('🧪 Incoming PUT request body:', req.body)

    try {
      await db.query('UPDATE Courses SET title = ?, instructor = ?, progress = ? WHERE id = ?', [
        title,
        instructor,
        progress,
        id,
      ])
      res.sendStatus(200)
    } catch (err) {
      console.error('❌ Error updating course:', err)
      res.status(500).json({ error: 'Failed to update course' })
    }
  })

  // Delete course
  app.delete('/courses/:id', async (req, res) => {
    const { id } = req.params
    try {
      await db.query('DELETE FROM Courses WHERE id = ?', [id])
      res.sendStatus(204)
    } catch (err) {
      console.error('❌ Error deleting course:', err)
      res.status(500).json({ error: 'Failed to delete course' })
    }
  })

  /**
   * -------------------------------
   * LOGIN ROUTES
   * -------------------------------
   */

  // Login existing user
  app.post('/login', async (req, res) => {
    const { email, password } = req.body
    console.log('Received login request:', email)

    try {
      const [rows] = await db.execute('SELECT * FROM LoginPage WHERE email = ? AND password = ?', [
        email,
        password,
      ])

      if (rows.length > 0) {
        res.status(200).json({ success: true, user: rows[0] })
      } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' })
      }
    } catch (err) {
      console.error('DB error during login:', err)
      res.status(500).json({ error: 'DB error' })
    }
  })

  /**
   * -------------------------------
   * SIGNUP ROUTES
   * -------------------------------
   */

  // Check if user with email already exists
  app.get('/signup', async (req, res) => {
    const { email } = req.query

    try {
      const [results] = await db.execute('SELECT * FROM LoginPage WHERE email = ?', [email])
      res.json(results)
    } catch (err) {
      console.error('❌ Signup check error:', err)
      res.status(500).json({ error: 'Database error' })
    }
  })

  // Register new user
  app.post('/signup', async (req, res) => {
    const { name, studentId, email, password } = req.body

    try {
      const [result] = await db.execute(
        'INSERT INTO LoginPage (name, studentId, email, password) VALUES (?, ?, ?, ?)',
        [name, studentId, email, password],
      )

      res.status(201).json({ message: 'User created', id: result.insertId })
    } catch (err) {
      console.error('❌ Signup insert error:', err)
      res.status(500).json({ error: 'Database error' })
    }
  })

  /**
   * -------------------------------
   * Root Check
   * -------------------------------
   */
  app.get('/', (req, res) => {
    res.send('✅ Backend is running!')
  })

  /**
   * -------------------------------
   * TO DO LIST ROUTES
   * -------------------------------
   */

  app.get('/tasks', async (req, res) => {
    const [rows] = await db.query('SELECT * FROM Tasks ORDER BY createdAt DESC')
    res.json(rows)
  })

  app.post('/tasks', async (req, res) => {
    const { text } = req.body
    if (!text) return res.status(400).json({ error: 'Task text is required' })
    const [result] = await db.query('INSERT INTO Tasks (text) VALUES (?)', [text])
    const [newTask] = await db.query('SELECT * FROM Tasks WHERE id = ?', [result.insertId])
    res.status(201).json(newTask[0])
  })

  app.patch('/tasks/:id', async (req, res) => {
    const { id } = req.params
    const { done } = req.body
    await db.query('UPDATE Tasks SET done = ? WHERE id = ?', [done, id])
    const [updated] = await db.query('SELECT * FROM Tasks WHERE id = ?', [id])
    res.json(updated[0])
  })

  app.delete('/tasks/:id', async (req, res) => {
    const { id } = req.params
    await db.query('DELETE FROM Tasks WHERE id = ?', [id])
    res.sendStatus(204)
  })

  // Start the server
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`)
  })
}

startServer().catch((err) => {
  console.error('❌ Failed to start server:', err)
})
