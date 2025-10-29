"use client";

import React, { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { AnimatePresence, motion } from 'framer-motion';

// Types
interface Subject {
  id: string;
  label: string;
  color: string;
}

interface Assignment {
  id: number;
  title: string;
  desc: string;
  due: Date;
  subject: string;
  subjectLabel: string;
  color: string;
}

interface CompletedAssignment extends Assignment {
  completedAt: Date;
}

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
} as const;

const listContainer = {
  initial: { opacity: 1 },
  animate: { opacity: 1, transition: { staggerChildren: 0.06 } },
} as const;

const listItem = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
} as const;

const collapseY = {
  initial: { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1 },
  exit: { height: 0, opacity: 0 },
} as const;

// Define your subjects and color tags
const subjects: Subject[] = [
  { id: 'history', label: 'IB History', color: 'bg-red-200 text-red-800' },
  { id: 'english', label: 'IB English Lit', color: 'bg-blue-200 text-blue-800' },
  { id: 'math', label: 'IB Math A&A', color: 'bg-green-200 text-green-800' },
  { id: 'physics', label: 'IB Physics', color: 'bg-yellow-200 text-yellow-800' },
  { id: 'tok', label: 'Theory of Knowledge', color: 'bg-purple-200 text-purple-800' },
  { id: 'chemistry', label: 'IB Chemistry', color: 'bg-pink-200 text-pink-800' },
];

type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

// Weekly schedule definition (simplified grid)
const scheduleSlots: Array<{
  id: string;
  label: string;
  classes: Record<Day, string>;
  color: string;
}> = [
  {
    id: 'slot1',
    label: '9:00–10:10',
    classes: {
      Monday: 'IB History',
      Tuesday: 'IB History',
      Wednesday: 'IB History',
      Thursday: 'IB History',
      Friday: 'IB History',
    },
    color: 'bg-red-200 dark:bg-red-900/30',
  },
  {
    id: 'slot2',
    label: '10:05/10:15–11:22',
    classes: {
      Monday: 'IB English Lit',
      Tuesday: 'IB English Lit',
      Wednesday: 'IB English Lit',
      Thursday: 'IB English Lit',
      Friday: 'IB English Lit',
    },
    color: 'bg-blue-200 dark:bg-blue-900/30',
  },
  {
    id: 'slot3',
    label: '11:04/11:27–12:36',
    classes: {
      Monday: 'IB Math A&A',
      Tuesday: 'IB Math A&A',
      Wednesday: 'IB Math A&A',
      Thursday: 'IB Math A&A',
      Friday: 'IB Math A&A',
    },
    color: 'bg-green-200 dark:bg-green-900/30',
  },
  {
    id: 'slot4',
    label: '12:36–1:26 / 12:47–1:46',
    classes: {
      Monday: 'Break / Lunch',
      Tuesday: 'IB Physics',
      Wednesday: 'Break / Lunch',
      Thursday: 'IB Physics',
      Friday: 'Break / Lunch',
    },
    color: 'bg-gray-100 dark:bg-slate-800',
  },
  {
    id: 'slot5',
    label: '1:26–2:33 / 1:46–2:46',
    classes: {
      Monday: 'IB Physics',
      Tuesday: 'Theory of Knowledge',
      Wednesday: 'IB Physics',
      Thursday: 'Theory of Knowledge',
      Friday: 'IB Physics',
    },
    color: 'bg-yellow-200 dark:bg-yellow-900/30',
  },
  {
    id: 'slot6',
    label: '2:38–3:45',
    classes: {
      Monday: 'IB Chemistry',
      Tuesday: 'IB Chemistry',
      Wednesday: 'IB Chemistry',
      Thursday: 'IB Chemistry',
      Friday: 'IB Chemistry',
    },
    color: 'bg-pink-200 dark:bg-pink-900/30',
  },
];

// Schedule component renders a simple grid
function Schedule() {
  const days: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border dark:border-slate-700">
        <thead>
          <tr>
            <th className="border p-2 dark:border-slate-700"></th>
            {days.map((day) => (
              <th key={day} className="border p-2 dark:border-slate-700">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {scheduleSlots.map((slot) => (
            <tr key={slot.id} className="h-16">
              <td className="border p-2 font-medium dark:border-slate-700">{slot.label}</td>
              {days.map((day) => (
                <td
                  key={day}
                  className={`border p-2 text-center dark:text-slate-100 dark:border-slate-700 ${slot.color}`}
                >
                  {slot.classes[day] || ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function IBCalendarDashboard() {
  const [activeTab, setActiveTab] = useState<'schedule' | 'assignments' | 'completed'>('schedule');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [completed, setCompleted] = useState<CompletedAssignment[]>([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [subject, setSubject] = useState(subjects[0].id);
  const [due, setDue] = useState<Date | null>(null);
  const [showAdd, setShowAdd] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Load persisted assignments and theme
  useEffect(() => {
    try {
      const raw = localStorage.getItem('assignments');
      if (raw) {
        const parsed: Array<Omit<Assignment, 'due'> & { due: string | Date }> = JSON.parse(raw);
        const revived: Assignment[] = parsed.map((a) => ({
          ...a,
          due: new Date(a.due as string),
        }));
        setAssignments(revived);
      }
    } catch {}

    try {
      const rawCompleted = localStorage.getItem('completed');
      if (rawCompleted) {
        const parsed: Array<Omit<CompletedAssignment, 'due' | 'completedAt'> & { due: string | Date; completedAt: string | Date }>
          = JSON.parse(rawCompleted);
        const revivedCompleted: CompletedAssignment[] = parsed.map((c) => ({
          ...c,
          due: new Date(c.due as string),
          completedAt: new Date(c.completedAt as string),
        }));
        setCompleted(revivedCompleted);
      }
    } catch {}

    try {
      const theme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = theme ? theme === 'dark' : prefersDark;
      setDarkMode(isDark);
      document.documentElement.classList.toggle('dark', isDark);
    } catch {}
  }, []);

  // Persist assignments
  useEffect(() => {
    try {
      localStorage.setItem('assignments', JSON.stringify(assignments));
    } catch {}
  }, [assignments]);

  // Persist completed
  useEffect(() => {
    try {
      localStorage.setItem('completed', JSON.stringify(completed));
    } catch {}
  }, [completed]);

  // Final save on page unload
  useEffect(() => {
    const handler = () => {
      try {
        localStorage.setItem('assignments', JSON.stringify(assignments));
        localStorage.setItem('completed', JSON.stringify(completed));
      } catch {}
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [assignments, completed]);

  // Toggle theme
  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  // Add a new assignment
  const handleAdd = () => {
    if (!title || !due) return;
    const subjectData = subjects.find((s) => s.id === subject)!;
    setAssignments((prev) => [
      ...prev,
      {
        id: Date.now(),
        title,
        desc,
        due,
        subject,
        subjectLabel: subjectData.label,
        color: subjectData.color,
      },
    ]);
    setTitle('');
    setDesc('');
    setSubject(subjects[0].id);
    setDue(null);
  };

  // Mark assignment complete (with fade‑out animation)
  const handleComplete = (id: number) => {
    const assignment = assignments.find((a) => a.id === id);
    if (!assignment) return;
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    setCompleted((prev) => [
      ...prev,
      { ...assignment, completedAt: new Date() },
    ]);
  };

  // Delete an assignment (without completing)
  const handleDelete = (id: number) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 text-gray-800 dark:from-slate-900 dark:to-slate-800 dark:text-slate-100">
      <div className="max-w-6xl mx-auto py-10 px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-indigo-600 dark:text-indigo-300 text-center sm:text-left">
            IB Calendar &amp; Assignment Tracker
          </h1>
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={toggleTheme}
              className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
            >
              {darkMode ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 dark:bg-slate-900 dark:border dark:border-slate-800">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            {([
              { id: 'schedule', label: 'Weekly Schedule' },
              { id: 'assignments', label: 'Assignments' },
              { id: 'completed', label: 'Completed' },
            ] as const).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={
                  `px-4 py-2 rounded-full border transition ` +
                  (activeTab === t.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700')
                }
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Schedule Tab */}
          {activeTab === 'schedule' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              <h2 className="text-2xl font-semibold mb-2 border-b pb-2">Weekly Schedule</h2>
              <p className="text-gray-500 mb-6">View your classes and manage upcoming assignments easily.</p>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <Schedule />
              </motion.div>
            </motion.div>
          )}

          {/* Assignments Tab */}
          {activeTab === 'assignments' && (
            <div>
              <h2 className="text-2xl font-semibold mb-2 border-b pb-2">Assignments</h2>
              <p className="text-gray-500 dark:text-slate-400 mb-6">Add your tasks with subject and due date.</p>

              {/* Add Assignment dropdown */}
              <div className="mb-6">
                <button
                  onClick={() => setShowAdd((s) => !s)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-800 hover:bg-gray-100 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                  aria-expanded={showAdd}
                  aria-controls="add-assignment-panel"
                >
                  <span className="font-medium">Add Assignment</span>
                  <span className="text-xl leading-none">{showAdd ? '▾' : '▸'}</span>
                </button>
                <AnimatePresence initial={false}>
                  {showAdd && (
                    <motion.div
                      id="add-assignment-panel"
                      key="add-assignment"
                      variants={collapseY}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      style={{ overflow: 'hidden' }}
                      className="mt-4"
                    >
                      <div className="space-y-4">
                        <div>
                          <label className="block mb-1 font-medium">Title</label>
                          <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., English Essay Draft"
                            className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 font-medium">Description (optional)</label>
                          <textarea
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            placeholder="Any notes or details..."
                            className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
                          ></textarea>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                          <div className="sm:flex-1">
                            <label className="block mb-1 font-medium">Subject</label>
                            <select
                              value={subject}
                              onChange={(e) => setSubject(e.target.value)}
                              className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
                            >
                              {subjects.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:flex-1">
                            <label className="block mb-1 font-medium">Due date &amp; time</label>
                            <DatePicker
                              selected={due}
                              onChange={(date: Date | null) => setDue(date)}
                              showTimeSelect
                              dateFormat="MMM d, yyyy h:mm aa"
                              className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={handleAdd}
                              className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow"
                            >
                              Add
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                {assignments.length === 0 ? (
                  <p className="text-gray-500 dark:text-slate-400">No assignments yet.</p>
                ) : (
                  <motion.div className="space-y-3" variants={listContainer} initial="initial" animate="animate">
                    <AnimatePresence>
                      {assignments.map((item: Assignment) => (
                        <motion.div
                          key={item.id}
                          layout
                          variants={listItem}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          transition={{ duration: 0.35 }}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-gray-200 rounded-xl bg-gray-50 dark:bg-slate-800 dark:border-slate-700"
                        >
                          <div className="min-w-0">
                            <span
                              className={`inline-block px-2 py-1 mr-2 rounded-full text-xs ${item.color}`}
                            >
                              {item.subjectLabel}
                            </span>
                            <strong className="block truncate">{item.title}</strong>
                            {item.desc && (
                              <p className="text-sm text-gray-600 dark:text-slate-300 break-words">{item.desc}</p>
                            )}
                            <p className="text-sm text-gray-700 dark:text-slate-300">
                              Due{' '}
                              {item.due.toLocaleString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: 'numeric',
                                minute: 'numeric',
                              })}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleComplete(item.id)}
                              className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                              aria-label="Mark complete"
                            >
                              Complete
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleDelete(item.id)}
                              className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                              aria-label="Delete assignment"
                            >
                              Delete
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* Completed Tab */}
          {activeTab === 'completed' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              <h2 className="text-2xl font-semibold mb-2 border-b pb-2">Completed</h2>
              {completed.length === 0 ? (
                <p className="text-gray-500">No completed assignments yet.</p>
              ) : (
                <div className="space-y-2">
                  {completed
                    .slice()
                    .sort(
                      (a: CompletedAssignment, b: CompletedAssignment) =>
                        b.completedAt.getTime() - a.completedAt.getTime()
                    )
                    .map((item: CompletedAssignment) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="p-4 border border-green-200 rounded-xl bg-green-50"
                      >
                        <span
                          className={`px-2 py-1 mr-2 rounded-full text-xs ${item.color}`}
                        >
                          {item.subjectLabel}
                        </span>
                        <strong>{item.title}</strong>
                        <p className="text-sm text-gray-700">
                          Completed on{' '}
                          {new Date(item.completedAt).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: 'numeric',
                          })}
                        </p>
                      </motion.div>
                    ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
