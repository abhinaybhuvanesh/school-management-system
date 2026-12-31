
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  Layers3,
  ArrowRight,
  Info,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const academicAreas = [
  {
    number: '01',
    title: 'Academic Years',
    description:
      'Create academic sessions, configure start and end dates, and manage academic years.',
    icon: CalendarDays,
    status: 'Start here',
    path: '/school/academics/academic-years',
  },
  {
    number: '02',
    title: 'Classes & Sections',
    description:
      'Create classes, organize sections and manage class-section combinations.',
    icon: Layers3,
    status: 'Coming next',
    path: '/school/academics/classes',
  },
  {
    number: '03',
    title: 'Subjects',
    description:
      'Manage subject names, codes, categories and class assignments.',
    icon: BookOpen,
    status: 'Coming next',
    path: '/school/academics/subjects',
  },
]

export default function AcademicsDashboardPage() {
  return (
    <main className="min-h-full bg-slate-50 p-5 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        <header>
          <p className="text-sm font-medium text-blue-700">
            School Administration
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-slate-950">
            Academics
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Manage academic years, classes, sections and subjects
            for your institution.
          </p>
        </header>

        <section className="border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-blue-50 text-blue-700">
                <CalendarDays size={20} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Academic year
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  No academic year is available yet.
                </p>
              </div>
            </div>

            <span className="w-fit border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
              Setup required
            </span>
          </div>

          <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
            <Info size={16} className="mt-0.5 shrink-0" />

            <p>
              Create an academic year to begin configuring your
              institution's academic structure.
            </p>
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Academic setup
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Manage the core academic structure of your institution.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {academicAreas.map((area) => {
              const Icon = area.icon

              return (
                <article
                  key={area.number}
                  className="flex min-h-56 flex-col border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center bg-blue-50 text-blue-700">
                      <Icon size={20} />
                    </div>

                    <span className="text-xs font-medium text-slate-400">
                      {area.number}
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-semibold text-slate-900">
                    {area.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                    {area.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      {area.status}
                    </span>

                    <Link
                      to={area.path}
                      aria-label={`Open ${area.title}`}
                      className="text-blue-700 hover:text-blue-900"
                    >
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section className="border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-slate-100 text-slate-700">
              <GraduationCap size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Build your academic structure
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Start with academic year configuration, then
                organize classes, sections and subjects.
              </p>

              <Link
                to="/school/academics/academic-years"
                className="mt-4 inline-flex min-h-10 items-center gap-2 border border-blue-800 bg-blue-800 px-4 text-sm font-medium text-white hover:bg-blue-900"
              >
                Manage Academic Years
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

      </div>
    </main>
  )
}
