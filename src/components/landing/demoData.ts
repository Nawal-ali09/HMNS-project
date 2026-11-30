export const demoCourses = [
  { id: 'biology', title: 'Cell Biology', instructor: 'Dr. Rivera', emoji: '🧬', color: 'blue' },
  { id: 'history', title: 'World History', instructor: 'Prof. Ellis', emoji: '🏛️', color: 'gold' },
  { id: 'chemistry', title: 'Chemistry II', instructor: 'Dr. Patel', emoji: '⚗️', color: 'green' },
]

export const demoAssignments = [
  {
    id: 'essay',
    title: 'Research essay',
    course: 'Cell Biology',
    due: 'Tomorrow',
    status: 'Pending',
  },
  {
    id: 'lab',
    title: 'Lab report 03',
    course: 'Chemistry II',
    due: 'Fri, Dec 4',
    status: 'Submitted',
  },
  {
    id: 'reading',
    title: 'Reading response',
    course: 'World History',
    due: 'Dec 8',
    status: 'Graded',
  },
]

export const demoSchedule = [
  { id: 'class', title: 'Cell Biology lecture', time: '9:00', type: 'class' },
  { id: 'deadline', title: 'Research essay due', time: '12:00', type: 'deadline' },
  { id: 'study', title: 'Study group', time: '14:00', type: 'event' },
]

export const demoNotes = [
  {
    id: 'membrane',
    title: 'Cell membrane recap',
    content: 'Phospholipid bilayer, transport proteins, and selective permeability.',
  },
  {
    id: 'history',
    title: 'Industrial revolution',
    content: 'Key changes in production, transport, and urban life.',
  },
  {
    id: 'exam',
    title: 'Exam questions to revisit',
    content: 'Review enzyme kinetics and the models from week four.',
  },
]

export const demoResources = [
  { id: 'guide', name: 'biology-study-guide.pdf', size: '2.4 MB', course: 'Cell Biology' },
  { id: 'slides', name: 'week-06-slides.pdf', size: '1.1 MB', course: 'Chemistry II' },
  { id: 'reading', name: 'primary-source-reader.pdf', size: '840 KB', course: 'World History' },
]
