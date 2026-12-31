import { useEffect, useState } from 'react'
import {
  Users,
  GraduationCap,
  CalendarCheck,
  BookOpen,
  ClipboardList,
  ArrowUpRight,
  BarChart3,
  CreditCard,
  Bus,
  Library,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type DashboardStats = {
  students: number
  teachers: number
  examinations: number
  marks: number
  attendanceMarked: number
  attendancePresent: number
  attendanceAbsent: number
  attendanceLate: number
  attendanceLeave: number
}

function readArray(key: string): unknown[] {
  try {
    const value = localStorage.getItem(key)
    if (!value) return []
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function readStats(): DashboardStats {
  const students = readArray('school_demo_students_v1')
  const teachers = readArray('school_demo_teachers_v1')
  const examinations = readArray('school_demo_examinations_v1')

  const attendance = {
    present: 0,
    absent: 0,
    late: 0,
    leave: 0,
  }

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith('school_attendance_')) continue


      let entries: Record<string, string> = {}
      try {
        entries = JSON.parse(localStorage.getItem(key) || '{}')
      } catch {
        continue
      }

      Object.values(entries).forEach((status) => {
        const normalized = String(status).toUpperCase()
        if (normalized === 'PRESENT') attendance.present++
        if (normalized === 'ABSENT') attendance.absent++
        if (normalized === 'LATE') attendance.late++
        if (normalized === 'LEAVE') attendance.leave++
      })

    }
  } catch {
    // Keep the dashboard usable if browser storage is unavailable.
  }


  let marksCount = 0
  const marksData = (() => {
    try {
      return JSON.parse(localStorage.getItem('school_demo_exam_marks_v1') || '{}')
    } catch {
      return {}
    }
  })()

  Object.values(marksData as Record<string, Record<string, number | ''>>)
    .forEach((record) => {
      marksCount += Object.values(record).filter(
        value => value !== ''
      ).length
    })

  const attendanceMarked =
    attendance.present +
    attendance.absent +
    attendance.late +
    attendance.leave

  return {
    students: students.length,
    teachers: teachers.length,
    examinations: examinations.length,
    marks: marksCount,
    attendanceMarked,
    attendancePresent: attendance.present,
    attendanceAbsent: attendance.absent,
    attendanceLate: attendance.late,
    attendanceLeave: attendance.leave,
  }
}

const modules = [
  {
    title: 'Students',
    description: 'Manage student records and profiles',
    icon: Users,
    path: '/school/students',
  },
  {
    title: 'Teachers',
    description: 'Manage teaching staff',
    icon: GraduationCap,
    path: '/school/teachers',
  },
  {
    title: 'Academics',
    description: 'Manage classes, subjects and academic years',
    icon: BookOpen,
    path: '/school/academics',
  },
  {
    title: 'Attendance',
    description: 'Record and review daily attendance',
    icon: CalendarCheck,
    path: '/school/attendance',
  },
  {
    title: 'Fees',
    description: 'Manage fee records and payments',
    icon: CreditCard,
    path: '/school/fees',
  },
  {
    title: 'Examinations',
    description: 'Create examinations and enter marks',
    icon: ClipboardList,
    path: '/school/examinations',
  },
  {
    title: 'Timetable',
    description: 'Manage class schedules',
    icon: CalendarCheck,
    path: '/school/timetable',
  },
  {
    title: 'Transport',
    description: 'Manage school transport',
    icon: Bus,
    path: '/school/transport',
  },
  {
    title: 'Library',
    description: 'Manage books and library records',
    icon: Library,
    path: '/school/library',
  },
  {
    title: 'Activities',
    description: 'Manage school activities',
    icon: Sparkles,
    path: '/school/activities',
  },
  {
    title: 'Reports',
    description: 'View and export school reports',
    icon: BarChart3,
    path: '/school/reports',
  },
]

export default function BranchAdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>(readStats)

  useEffect(() => {
    const refresh = () => setStats(readStats())
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    refresh()

    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  const attendancePercentage = stats.attendanceMarked
    ? Math.round(
        (stats.attendancePresent / stats.attendanceMarked) * 100,
      )
    : 0

  const cards = [
    {
      label: 'Total students',
      value: stats.students,
      note: 'Student records',
      icon: Users,
    },
    {
      label: 'Total teachers',
      value: stats.teachers,
      note: 'Teacher records',
      icon: GraduationCap,
    },
    {
      label: 'Attendance',
      value: `${attendancePercentage}%`,
      note: `${stats.attendanceMarked} records marked`,
      icon: CalendarCheck,
    },
    {
      label: 'Examinations',
      value: stats.examinations,
      note: `${stats.marks} marks entered`,
      icon: ClipboardList,
    },
  ]

  return (
    <main className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
            School administration
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            School Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            An overview of your school's daily operations.
          </p>
        </header>

        <section className="rounded-xl bg-blue-800 p-6 text-white sm:p-8">
          <p className="text-sm font-medium text-blue-100">
            Welcome to your workspace
          </p>
          <h2 className="mt-2 text-xl font-semibold sm:text-2xl">
            Your school's operations, in one place.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
            Monitor school activity and access the management modules
            from your dashboard.
          </p>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              School overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Current records from your browser's demo data.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon

              return (
                <article
                  key={card.label}
                  className="border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">{card.label}</p>
                    <Icon size={19} className="text-blue-700" />
                  </div>
                  <p className="mt-3 text-3xl font-bold text-slate-900">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {card.note}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">
                Attendance summary
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Attendance entries saved in the Attendance module.
              </p>
            </div>
            <Link
              to="/school/attendance"
              className="text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              Manage attendance
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Present', stats.attendancePresent],
              ['Absent', stats.attendanceAbsent],
              ['Late', stats.attendanceLate],
              ['Leave', stats.attendanceLeave],
            ].map(([label, value]) => (
              <div key={label} className="bg-slate-50 p-4">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-slate-600">Present percentage</span>
              <span className="font-semibold text-slate-900">
                {attendancePercentage}%
              </span>
            </div>
            <div className="h-2 overflow-hidden bg-slate-100">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${attendancePercentage}%` }}
              />
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              School modules
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a module to manage your school.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {modules.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="group border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center bg-blue-50 text-blue-700">
                      <Icon size={21} strokeWidth={1.8} />
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-slate-400 group-hover:text-blue-700"
                    />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {item.description}
                  </p>
                </Link>
              )
            })}
          </div>
        </section>

        <p className="text-xs text-slate-500">
          Demo mode: dashboard statistics are based on data saved in this
          browser. They are not connected to a live school database.
        </p>
      </div>
    </main>
  )
}
