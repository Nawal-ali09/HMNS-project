const day = (offset: number, hh = 23, mm = 59) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  date.setHours(hh, mm, 0, 0)
  return date.toISOString()
}

export const sampleCourses = [
  {
    key: 'dsa',
    title: 'Data Structures & Algorithms',
    instructor: 'Dr. Ayesha Khan',
    category: 'Software',
    status: 'active',
    emoji: '🌳',
    color: 'blue',
    meetings: [
      { day: 1, start: '09:00', end: '10:30' },
      { day: 3, start: '09:00', end: '10:30' },
    ],
  },
  {
    key: 'dld',
    title: 'Digital Logic Design',
    instructor: 'Engr. Bilal Ahmed',
    category: 'Hardware',
    status: 'active',
    emoji: '🔌',
    color: 'amber',
    meetings: [
      { day: 1, start: '11:00', end: '12:30' },
      { day: 4, start: '11:00', end: '12:30' },
    ],
  },
  {
    key: 'coa',
    title: 'Computer Organization & Architecture',
    instructor: 'Dr. Usman Tariq',
    category: 'Hardware',
    status: 'active',
    emoji: '🧠',
    color: 'violet',
    meetings: [
      { day: 2, start: '10:00', end: '11:30' },
      { day: 4, start: '14:00', end: '15:30' },
    ],
  },
  {
    key: 'os',
    title: 'Operating Systems',
    instructor: 'Dr. Sana Malik',
    category: 'Software',
    status: 'active',
    emoji: '🖥️',
    color: 'teal',
    meetings: [
      { day: 2, start: '13:00', end: '14:30' },
      { day: 5, start: '09:00', end: '10:30' },
    ],
  },
  {
    key: 'cn',
    title: 'Computer Networks',
    instructor: 'Engr. Hamza Rauf',
    category: 'Networking',
    status: 'active',
    emoji: '🌐',
    color: 'green',
    meetings: [{ day: 3, start: '13:00', end: '14:30' }],
  },
  {
    key: 'emb',
    title: 'Embedded Systems Lab',
    instructor: 'Engr. Zainab Fatima',
    category: 'Lab',
    status: 'active',
    emoji: '🔧',
    color: 'rose',
    meetings: [{ day: 5, start: '14:00', end: '17:00' }],
  },
  {
    key: 'dbms',
    title: 'Database Systems',
    instructor: 'Dr. Omar Siddiqui',
    category: 'Software',
    status: 'completed',
    emoji: '🗄️',
    color: 'indigo',
    meetings: [],
  },
] as const

export const sampleAssignments = [
  {
    course: 'dsa',
    title: 'Implement an AVL tree with insert and delete',
    due: day(-1),
    status: 'pending',
    priority: 'high',
    notes: 'Include rotation diagrams in the report and test with 1000 random keys.',
    checklist: [
      'Left and right rotations',
      'Rebalancing after delete',
      'Unit tests',
      'Report with diagrams',
    ],
  },
  {
    course: 'dld',
    title: 'Lab 4: Design a 4-bit ALU in Verilog',
    due: day(1),
    status: 'pending',
    priority: 'high',
    notes: 'Support add, subtract, AND, OR and XOR. Submit the testbench and waveform screenshots.',
    checklist: ['Write the ALU module', 'Write the testbench', 'Simulate and capture waveforms'],
  },
  {
    course: 'os',
    title: 'CPU scheduling simulator (FCFS, SJF, Round Robin)',
    due: day(3),
    status: 'pending',
    priority: 'medium',
    notes: 'Print the Gantt chart plus average waiting and turnaround times.',
    checklist: ['FCFS', 'SJF', 'Round Robin with quantum', 'Compare results'],
  },
  {
    course: 'cn',
    title: 'Subnetting problem set (VLSM)',
    due: day(4),
    status: 'pending',
    priority: 'medium',
    notes: 'Show the working for every subnet.',
    checklist: [],
  },
  {
    course: 'coa',
    title: 'Pipeline hazards worksheet',
    due: day(6),
    status: 'pending',
    priority: 'low',
    notes: 'Identify data, control and structural hazards and draw the forwarding paths.',
    checklist: [],
  },
  {
    course: 'emb',
    title: 'Lab 6: Blink and read a button with an ARM microcontroller',
    due: day(8),
    status: 'pending',
    priority: 'medium',
    notes: 'Use GPIO interrupts instead of polling.',
    checklist: ['Configure GPIO', 'Write the ISR', 'Debounce the button'],
  },
  {
    course: 'dsa',
    title: 'Quiz 2: Graphs and BFS/DFS',
    due: day(-4),
    status: 'graded',
    priority: 'medium',
    grade: '18/20',
    notes: '',
    checklist: [],
  },
  {
    course: 'os',
    title: 'Assignment 1: Process creation with fork()',
    due: day(-7),
    status: 'submitted',
    priority: 'low',
    notes: '',
    checklist: [],
  },
] as const

export const sampleNotes = [
  {
    course: 'dsa',
    title: 'AVL tree rotations cheat sheet',
    content: `Balance factor = height(left) - height(right). Rebalance when it is outside -1..1.

- Left-Left: single right rotation
- Right-Right: single left rotation
- Left-Right: left rotation on the child, then right rotation
- Right-Left: right rotation on the child, then left rotation

Insert is O(log n). After a delete, you may need to rebalance every ancestor up to the root.`,
    pinned: true,
  },
  {
    course: 'dld',
    title: 'K-map simplification rules',
    content: `Group 1s in powers of two (1, 2, 4, 8). Groups may wrap around the edges. Larger groups mean fewer literals.

Don't-care terms (X) can be included in a group if they make it larger, never on their own.

Example: F(A,B,C) = Σm(1,3,5,7) simplifies to C.`,
  },
  {
    course: 'os',
    title: 'Deadlock: four necessary conditions',
    content: `1. Mutual exclusion
2. Hold and wait
3. No preemption
4. Circular wait

Break any one to prevent deadlock. Banker's algorithm avoids it by only granting a request if the system stays in a safe state.`,
  },
  {
    course: 'cn',
    title: 'OSI vs TCP/IP layers',
    content: `OSI: Physical, Data Link, Network, Transport, Session, Presentation, Application.
TCP/IP: Link, Internet, Transport, Application.

TCP is reliable (handshake, ACKs, retransmission). UDP is connectionless and faster, used for DNS and streaming.`,
  },
  {
    course: 'coa',
    title: 'Five-stage MIPS pipeline',
    content: `IF, ID, EX, MEM, WB.

Data hazards are solved with forwarding or stalls. A load-use hazard still needs one stall cycle. Branch hazards use prediction or a delay slot.`,
  },
  {
    course: 'emb',
    title: 'Interrupt checklist for ARM Cortex-M',
    content: `1. Enable the peripheral clock
2. Configure the pin as input with pull-up
3. Set the EXTI trigger edge
4. Enable the NVIC line
5. Keep the ISR short: set a flag, do the work in main
6. Clear the pending bit`,
  },
] as const

export const sampleTasks = [
  'Push the AVL tree code to GitHub',
  'Review K-map examples before the DLD lab',
  'Email Dr. Sana about the scheduler assignment format',
  'Print the networking problem set',
  'Charge the dev board and check the USB cable',
] as const

export const sampleEvents = [
  {
    title: 'DSA study group',
    course: 'dsa',
    day: 2,
    start: '16:00',
    end: '17:30',
    location: 'Library, room 2',
  },
  {
    title: 'Verilog lab session',
    course: 'dld',
    day: 3,
    start: '15:00',
    end: '17:00',
    location: 'Digital Lab',
  },
  {
    title: 'FYP meeting with supervisor',
    course: null,
    day: 4,
    start: '12:30',
    end: '13:00',
    location: 'Faculty block',
  },
  { title: 'Gym', course: null, day: 1, start: '18:30', end: '19:30', location: '' },
] as const

// Minutes studied, today going back 6 days (index 0 = today).
export const sampleStudyMinutes = [50, 75, 0, 100, 25, 90, 60] as const

export const sampleResources = [
  { course: 'dsa', title: 'DSA - Lecture 7 - AVL Trees.pdf' },
  { course: 'dld', title: 'DLD - Verilog Quick Reference.pdf' },
  { course: 'os', title: 'OS - Scheduling Algorithms Slides.pdf' },
  { course: 'coa', title: 'COA - MIPS Instruction Set Summary.pdf' },
  { course: 'cn', title: 'CN - Subnetting Practice Sheet.pdf' },
] as const
