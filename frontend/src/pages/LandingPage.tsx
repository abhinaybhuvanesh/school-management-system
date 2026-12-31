
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

const capabilities = [
  {
    number: '01',
    title: 'Institution registration',
    description:
      'Review institution applications, examine submitted details and record approval or rejection decisions.',
    details: [
      'Review registration requests',
      'Track application status',
      'Maintain institution records',
    ],
  },
  {
    number: '02',
    title: 'Organisation and branches',
    description:
      'Keep approved institution records and branch structures organised within one administrative workspace.',
    details: [
      'Maintain institution information',
      'Organise branch records',
      'Manage administrative ownership',
    ],
  },
  {
    number: '03',
    title: 'Platform access',
    description:
      'Oversee authorised platform accounts and institution access, keeping platform administration separate from institution operations.',
    details: [
      'Manage platform-level accounts',
      'Review institution access status',
      'Maintain administrative oversight',
    ],
  },
]

const workflow = [
  {
    number: '01',
    title: 'Application submitted',
    description:
      'A school submits its institution registration request for review.',
  },
  {
    number: '02',
    title: 'Application reviewed',
    description:
      'A School Management System platform administrator examines the submitted information.',
  },
  {
    number: '03',
    title: 'Decision recorded',
    description:
      'The administrator records the approval or rejection decision.',
  },
  {
    number: '04',
    title: 'Institution onboarding',
    description:
      'Following approval, institution account setup and access configuration can proceed.',
  },
]

const pageWidth =
  'mx-auto w-full max-w-[1920px] px-5 sm:px-8 lg:px-12 xl:px-16'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565C0]'

const btn =
  'inline-flex items-center justify-center rounded-[4px] px-5 py-2.5 text-[13.5px] font-medium tracking-[-0.005em] transition-colors duration-150'

const btnPrimary = 'bg-[#1565C0] text-white hover:bg-[#0D4F9E]'

const btnSecondary =
  'border border-[#D8E4F0] bg-white text-[#0F1A2A] hover:border-[#1565C0] hover:text-[#1565C0]'

const cardHover =
  'group relative transition duration-200 ease-out hover:border-[#9DBFE8] hover:shadow-[0_8px_24px_rgba(21,101,192,0.10)] motion-reduce:transition-none'

const cardQuiet =
  'group relative transition duration-200 ease-out hover:border-[#9DBFE8] hover:shadow-[0_8px_24px_rgba(21,101,192,0.10)] motion-reduce:transition-none'

function Eyebrow({
  children,
  tone = 'blue',
}: {
  children: ReactNode
  tone?: 'blue' | 'muted'
}) {
  const color = tone === 'blue' ? 'text-[#1565C0]' : 'text-[#64748B]'

  return (
    <p className={`text-[10.5px] font-semibold uppercase tracking-[0.16em] ${color}`}>
      {children}
    </p>
  )
}

export default function LandingPage() {
  useEffect(() => {
    document.title = 'School Management System  | Education Administration'
  }, [])

  return (
    <div className="min-h-screen bg-white font-sans text-[#0F1A2A] antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3 focus:text-sm"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div
          className={`${pageWidth} flex h-[64px] items-center justify-between gap-6`}
        >
          <Link
            to="/"
            aria-label="School Management System  home"
            className={`flex items-center gap-3 ${focusRing}`}
          >
            <img
              src="/school-management-logo.svg"
              alt=""
              width="36"
              height="36"
              className="h-8 w-auto object-contain"
            />
            <span className="text-[14.5px] font-semibold tracking-[-0.01em]">
              School Management System
              <span className="ml-1.5 font-normal text-[#64748B]">

              </span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex items-center gap-1 sm:gap-2"
          >
            <a
              href="#platform"
              className={`hidden rounded-[4px] px-3 py-2 text-[13.5px] text-[#3D4A58] transition-colors hover:text-[#0F1A2A] sm:block ${focusRing}`}
            >
              Platform
            </a>
            <a
              href="#capabilities"
              className={`hidden rounded-[4px] px-3 py-2 text-[13.5px] text-[#3D4A58] transition-colors hover:text-[#0F1A2A] sm:block ${focusRing}`}
            >
              Capabilities
            </a>
            <Link
  to="/school/login"
  className={`${btn} ${btnSecondary} ${focusRing}`}
>
  School login
</Link>

<Link
  to="/login"
  className={`${btn} ${btnPrimary} ml-2 ${focusRing}`}
>
  Admin sign in
</Link>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section id="platform" className="border-b border-[#E2E8F0] bg-[#F5F9FE]">
          <div
            className={`${pageWidth} grid items-start gap-12 pt-16 pb-12 sm:pt-20 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-20 lg:pt-24 lg:pb-16`}
          >
            <div>
              <Eyebrow>Education administration software</Eyebrow>

              <h1 className="mt-4 max-w-[600px] text-[38px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0F1A2A] sm:text-[46px] lg:text-[54px]">
                A clearer way to manage institutions and administrative access.
              </h1>

              <p className="mt-6 max-w-[540px] text-[15.5px] leading-[1.7] text-[#3D4A58]">
                School Management System provides a central administrative workspace for
                institution registration, organisation records, branch
                management and platform access. It helps administrators
                coordinate these responsibilities while keeping institution
                operations separate from platform administration.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/login"
                  className={`${btn} ${btnPrimary} px-5 py-3 ${focusRing}`}
                >
                  Platform administrator sign in
                </Link>
                <Link
                  to="/register-institution"
                  className={`${btn} ${btnSecondary} px-5 py-3 ${focusRing}`}
                >
                  Register your institution
                </Link>
                <Link
  to="/school/login"
  className={`${btn} ${btnSecondary} px-5 py-3 ${focusRing}`}
>
  School Admin sign in
</Link>
              </div>

              <p className="mt-7 max-w-[480px] text-[12.5px] leading-6 text-[#64748B]">
                Register your institution to begin the onboarding and review
                process.
              </p>
            </div>

            {/* Platform overview */}
            <aside className="w-full border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] px-7 py-6">
                <Eyebrow tone="muted">Platform overview</Eyebrow>
                <h2 className="mt-3 text-[20px] font-semibold tracking-[-0.015em]">
                  One administrative workspace
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-6 text-[#64748B]">
                  Core responsibilities for managing an institution network.
                </p>
              </div>

              <div>
                {capabilities.map((item) => (
                  <article
                    key={item.number}
                    className="grid grid-cols-[28px_1fr] gap-4 border-b border-[#E2E8F0] px-7 py-5 transition-colors duration-150 last:border-b-0 hover:bg-[#F5F9FE]"
                  >
                    <span
                      aria-hidden="true"
                      className="pt-0.5 font-mono text-[12px] tabular-nums text-[#1565C0]"
                    >
                      {item.number}
                    </span>
                    <div>
                      <h3 className="text-[14px] font-semibold tracking-[-0.005em]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-[1.6] text-[#64748B]">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="border-t border-[#E2E8F0] bg-[#F5F9FE] px-7 py-3">
                <p className="text-[11.5px] leading-5 text-[#64748B]">
                  Overview of platform responsibilities, not live account data.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Capabilities */}
        <section
          id="capabilities"
          aria-labelledby="capabilities-heading"
          className="border-b border-[#E2E8F0] bg-white"
        >
          <div className={`${pageWidth} pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24`}>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
              <div>
                <Eyebrow>Platform capabilities</Eyebrow>
                <h2
                  id="capabilities-heading"
                  className="mt-4 max-w-[460px] text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[32px] lg:text-[36px]"
                >
                  The essential tools for organised administration.
                </h2>
              </div>
              <p className="max-w-[520px] text-[15px] leading-[1.75] text-[#3D4A58] lg:pt-11">
                Managing an institution network involves more than storing
                records. Administrators need to review applications, maintain
                branch structures and oversee authorised platform access.
                School Management System brings these responsibilities into one administrative
                workspace.
              </p>
            </div>

            <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-3">
              {capabilities.map((item) => (
                <article key={item.number} className="flex flex-col">
                  <div className="flex items-center gap-3 border-b border-[#D8E4F0] pb-3">
                    <span className="font-mono text-[11.5px] tabular-nums text-[#1565C0]">
                      {item.number}
                    </span>
                    <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
                  </div>

                  <h3 className="mt-5 text-[17px] font-semibold tracking-[-0.012em] text-[#0F1A2A]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.65] text-[#64748B]">
                    {item.description}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {item.details.map((detail) => (
                      <li
                        key={detail}
                        className="flex items-start gap-2.5 text-[13px] leading-6 text-[#3D4A58]"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          className="mt-1 h-3.5 w-3.5 shrink-0 text-[#1565C0]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 8.5l3 3L13 5" />
                        </svg>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Onboarding */}
        <section
          aria-labelledby="workflow-heading"
          className="border-b border-[#E2E8F0] bg-[#F5F9FE]"
        >
          <div className={`${pageWidth} py-16 sm:py-20 lg:py-24`}>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
              <div>
                <Eyebrow>Institution onboarding</Eyebrow>
                <h2
                  id="workflow-heading"
                  className="mt-4 max-w-[460px] text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[32px] lg:text-[36px]"
                >
                  A defined process from application to account setup.
                </h2>
              </div>
              <p className="max-w-[520px] text-[15px] leading-[1.75] text-[#3D4A58] lg:pt-11">
                Institution onboarding starts with a registration request and
                proceeds through administrative review. Once a decision is
                recorded, subsequent account setup can follow the
                institution's approval status and access requirements.
              </p>
            </div>

            <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {workflow.map((step) => (
                <li
                  key={step.number}
                  className={`${cardHover} border border-[#D8E4F0] border-t-4 border-t-[#42A5F5] bg-white p-6`}
                >
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1565C0]">
                    Step {step.number}
                  </p>
                  <h3 className="mt-4 text-[16px] font-semibold tracking-[-0.012em] text-[#0F1A2A]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.65] text-[#64748B]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <p className="mt-10 max-w-[600px] text-[12px] leading-5 text-[#64748B]">
              Account creation and provisioning depend on the implemented
              application and backend processes.
            </p>
          </div>
        </section>

        {/* Access */}
        <section
          aria-labelledby="access-heading"
          className="border-b border-[#E2E8F0] bg-white"
        >
          <div className={`${pageWidth} py-16 sm:py-20 lg:py-24`}>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
              <div>
                <Eyebrow>Access and responsibilities</Eyebrow>
                <h2
                  id="access-heading"
                  className="mt-4 max-w-[460px] text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[32px] lg:text-[36px]"
                >
                  The right workspace for each role.
                </h2>
              </div>
              <p className="max-w-[520px] text-[15px] leading-[1.75] text-[#3D4A58] lg:pt-11">
                Platform administrators and institution users perform
                different tasks. The registration page provides the entry
                point for institutions that need to begin onboarding.
              </p>
            </div>

           <div className="mt-14 grid gap-6 md:grid-cols-3">
              <article
                className={`${cardQuiet} flex flex-col border border-[#E2E8F0] border-t-4 border-t-[#1565C0] bg-white p-7 sm:p-8`}
              >
                <Eyebrow tone="muted">Platform administration</Eyebrow>
                <h3 className="mt-4 text-[20px] font-semibold tracking-[-0.018em] text-[#0F1A2A]">
                  School Management System administrators
                </h3>
                <p className="mt-3 flex-1 text-[13.5px] leading-[1.65] text-[#64748B]">
                  Manage institution registration requests, organisation and
                  branch records, and platform-level access.
                </p>
                <div className="mt-7">
                  <Link
                    to="/login"
                    className={`${btn} ${btnPrimary} ${focusRing}`}
                  >
                    Admin sign in
                  </Link>
                </div>
              </article>

              <article
                className={`${cardQuiet} flex flex-col border border-[#E2E8F0] border-t-4 border-t-[#1565C0] bg-white p-7 sm:p-8`}
              >
                <Eyebrow tone="muted">Institution onboarding</Eyebrow>
                <h3 className="mt-4 text-[20px] font-semibold tracking-[-0.018em] text-[#0F1A2A]">
                  Register a school
                </h3>
                <p className="mt-3 flex-1 text-[13.5px] leading-[1.65] text-[#64748B]">
                  Submit your institution details to begin the application
                  review and onboarding process.
                </p>
                <div className="mt-7">
                  <Link
                    to="/register-institution"
                    className={`${btn} ${btnSecondary} ${focusRing}`}
                  >
                    Register your institution
                  </Link>
                </div>
              </article>
              <article
  className={`${cardQuiet} flex flex-col border border-[#E2E8F0] border-t-4 border-t-[#1565C0] bg-white p-7 sm:p-8`}
>
  <Eyebrow tone="muted">Institution administration</Eyebrow>

  <h3 className="mt-4 text-[20px] font-semibold tracking-[-0.018em] text-[#0F1A2A]">
    School administrators
  </h3>

  <p className="mt-3 flex-1 text-[13.5px] leading-[1.65] text-[#64748B]">
    Access your institution workspace to manage academic,
    student and administrative operations.
  </p>

  <div className="mt-7">
    <Link
      to="/school/login"
      className={`${btn} ${btnPrimary} ${focusRing}`}
    >
      School Admin sign in
    </Link>
  </div>
</article>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#F5F9FE]">
        <div className={`${pageWidth} py-6`}>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/school-management-logo.svg"
                alt=""
                width="32"
                height="32"
                className="h-8 w-auto object-contain"
              />
              <p className="text-[13.5px] font-semibold tracking-[-0.005em] whitespace-nowrap">
                School Management System
              </p>
            </div>

            <nav
              aria-label="Legal information"
              className="flex items-center gap-x-6 text-[13px] text-[#3D4A58]"
            >
              <Link
                to="/privacy"
                className={`transition-colors hover:text-[#1565C0] ${focusRing}`}
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className={`transition-colors hover:text-[#1565C0] ${focusRing}`}
              >
                Terms and Conditions
              </Link>
            </nav>

            <p className="text-[12.5px] text-[#64748B] whitespace-nowrap">
              &copy; {new Date().getFullYear()} School Management System .
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
