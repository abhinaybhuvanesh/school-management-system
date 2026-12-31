import { useEffect, useState } from 'react'
import { transportService } from '../features/transport/transportService'
import {
  Bus,
  MapPin,
  Users,
  Clock3,
  Search,
  Plus,
  X,
  CalendarDays,
} from 'lucide-react'

type TransportTab = 'Overview' | 'Routes' | 'Vehicles' | 'Assignments'

type RouteForm = {
  name: string
  code: string
  startPoint: string
  destination: string
  stops: string
  pickupTime: string
  dropTime: string
}

type VehicleForm = {
  registrationNumber: string
  vehicleType: string
  capacity: string
  driverName: string
  driverPhone: string
  routeCode: string
  status: string
}

type AssignmentForm = {
  studentId: string
  routeCode: string
  vehicleNumber: string
  pickupStop: string
  dropoffStop: string
  startDate: string
  endDate: string
  status: string
}

const tabs: TransportTab[] = ['Overview', 'Routes', 'Vehicles', 'Assignments']

const emptyRoute: RouteForm = {
  name: '',
  code: '',
  startPoint: '',
  destination: '',
  stops: '',
  pickupTime: '',
  dropTime: '',
}

const emptyVehicle: VehicleForm = {
  registrationNumber: '',
  vehicleType: 'Bus',
  capacity: '',
  driverName: '',
  driverPhone: '',
  routeCode: '',
  status: 'Active',
}

const emptyAssignment: AssignmentForm = {
  studentId: '',
  routeCode: '',
  vehicleNumber: '',
  pickupStop: '',
  dropoffStop: '',
  startDate: '',
  endDate: '',
  status: 'Scheduled',
}

const routeColumns = [
  'Route code',
  'Route name',
  'Starting point',
  'Destination',
  'Pickup',
  'Drop-off',
]

const vehicleColumns = [
  'Registration number',
  'Vehicle type',
  'Capacity',
  'Driver',
  'Assigned route',
  'Status',
]

const assignmentColumns = [
  'Student',
  'Route',
  'Vehicle',
  'Pickup stop',
  'Drop-off stop',
  'Start date',
  'End date',
  'Status',
]

export default function TransportPage() {
  const [dashboard, setDashboard] = useState({
    totalVehicles: 0,
    totalRoutes: 0,
    totalDrivers: 0,
    assignedStudents: 0,
  })

  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const [transportRoutes, setTransportRoutes] = useState<any[]>([])
  const [transportVehicles, setTransportVehicles] = useState<any[]>([])
  const [transportAssignments, setTransportAssignments] = useState<any[]>([])

  const [listsLoading, setListsLoading] = useState(true)
  const [listsError, setListsError] = useState('')


  useEffect(() => {
    let cancelled = false
    async function load() {
      setDashboardLoading(true)
      setListsLoading(true)
      try {
        const [dash, routes, vehicles, assignments] = await Promise.all([
          transportService.getDashboard(),
          transportService.getRoutes(),
          transportService.getVehicles(),
          transportService.getStudentAssignments(),
        ])
        if (cancelled) return
        setDashboard(dash.data.data)
        setTransportRoutes(routes.data.data)
        setTransportVehicles(vehicles.data.data)
        setTransportAssignments(assignments.data.data)
        setDashboardError('')
        setListsError('')
      } catch {
        if (!cancelled) {
          setDashboardError('Unable to load local transport demo data.')
          setListsError('Unable to load local transport demo data.')
        }
      } finally {
        if (!cancelled) {
          setDashboardLoading(false)
          setListsLoading(false)
        }
      }
    }
    void load()
    return () => { cancelled = true }
  }, [])

  const [activeTab, setActiveTab] = useState<TransportTab>('Overview')
  const [search, setSearch] = useState('')

  const [showRouteForm, setShowRouteForm] = useState(false)
  const [showVehicleForm, setShowVehicleForm] = useState(false)
  const [showAssignmentForm, setShowAssignmentForm] = useState(false)

  const [routeForm, setRouteForm] = useState<RouteForm>(emptyRoute)
  const [vehicleForm, setVehicleForm] = useState<VehicleForm>(emptyVehicle)

  const [assignmentForm, setAssignmentForm] =
    useState<AssignmentForm>(emptyAssignment)

  const [formMessage, setFormMessage] = useState('')

  function closeForms() {
    setShowRouteForm(false)
    setShowVehicleForm(false)
    setShowAssignmentForm(false)
    setFormMessage('')
  }

  function openRouteForm() {
    setActiveTab('Routes')
    closeForms()
    setShowRouteForm(true)
  }

  function openVehicleForm() {
    setActiveTab('Vehicles')
    closeForms()
    setShowVehicleForm(true)
  }

  function openAssignmentForm() {
    setActiveTab('Assignments')
    closeForms()
    setShowAssignmentForm(true)
  }


  async function refreshTransport() {
    const [dash, routes, vehicles, assignments] = await Promise.all([
      transportService.getDashboard(),
      transportService.getRoutes(),
      transportService.getVehicles(),
      transportService.getStudentAssignments(),
    ])
    setDashboard(dash.data.data)
    setTransportRoutes(routes.data.data)
    setTransportVehicles(vehicles.data.data)
    setTransportAssignments(assignments.data.data)
  }

  async function handleRouteSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await transportService.createRoute({
        branchId: '11111111-1111-4111-8111-111111111111',
        routeName: routeForm.name.trim(),
        routeCode: routeForm.code.trim(),
        startingPoint: routeForm.startPoint.trim(),
        destination: routeForm.destination.trim(),
        stops: routeForm.stops.split('\n').map(value => value.trim()).filter(Boolean),
        pickupTime: routeForm.pickupTime,
        dropTime: routeForm.dropTime,
      })
      await refreshTransport()
      setRouteForm(emptyRoute)
      setShowRouteForm(false)
      setFormMessage('Route saved successfully.')
    } catch (error) {
      setFormMessage(error instanceof Error ? error.message : 'Could not save route.')
    }
  }

  async function handleVehicleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await transportService.createVehicle({
        branchId: '11111111-1111-4111-8111-111111111111',
        registrationNumber: vehicleForm.registrationNumber.trim().toUpperCase(),
        vehicleType: vehicleForm.vehicleType,
        seatingCapacity: Number(vehicleForm.capacity),
        driverName: vehicleForm.driverName.trim(),
        driverPhone: vehicleForm.driverPhone.trim(),
        routeCode: vehicleForm.routeCode.trim(),
        status: vehicleForm.status,
      })
      await refreshTransport()
      setVehicleForm(emptyVehicle)
      setShowVehicleForm(false)
      setFormMessage('Vehicle saved successfully.')
    } catch (error) {
      setFormMessage(error instanceof Error ? error.message : 'Could not save vehicle.')
    }
  }

  async function handleAssignmentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (assignmentForm.endDate && assignmentForm.endDate < assignmentForm.startDate) {
      setFormMessage('End date must be on or after the start date.')
      return
    }
    if (!transportRoutes.some(route => route.routeCode === assignmentForm.routeCode)) {
      setFormMessage('Please enter an existing route code.')
      return
    }
    if (!transportVehicles.some(vehicle => vehicle.registrationNumber === assignmentForm.vehicleNumber.toUpperCase())) {
      setFormMessage('Please enter an existing vehicle registration number.')
      return
    }
    try {
      await transportService.createStudentAssignment({
        ...assignmentForm,
        vehicleNumber: assignmentForm.vehicleNumber.toUpperCase(),
      })
      await refreshTransport()
      setAssignmentForm(emptyAssignment)
      setShowAssignmentForm(false)
      setFormMessage('Student transport assignment saved successfully.')
    } catch (error) {
      setFormMessage(error instanceof Error ? error.message : 'Could not save assignment.')
    }
  }

  const primaryButton =
    'inline-flex h-10 items-center justify-center gap-2 border border-[#1966C5] bg-[#1966C5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#154A9B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565C0] disabled:cursor-not-allowed disabled:opacity-60'

  const inputClass =
    'h-10 w-full border border-[#D8E4F0] bg-white px-3 text-sm text-[#0F1A2A] outline-none placeholder:text-slate-400 focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/10'

  const labelClass =
    'mb-1.5 block text-sm font-medium text-[#243247]'

  return (
    <main className="min-h-full p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#1565C0]">
              School Management
            </p>

            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Transport
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage school routes, vehicles, and student transport assignments.
            </p>
          </div>

          <button
            type="button"
            onClick={
              activeTab === 'Vehicles'
                ? openVehicleForm
                : activeTab === 'Assignments'
                  ? openAssignmentForm
                  : openRouteForm
            }
            className={primaryButton}
          >
            <Plus size={17} />

            {activeTab === 'Vehicles'
              ? 'Add vehicle'
              : activeTab === 'Assignments'
                ? 'Assign student'
                : 'Add route'}
          </button>
        </div>

        <div className="mt-8 border-b border-slate-200">
          <nav
            aria-label="Transport sections"
            className="flex gap-6 overflow-x-auto"
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab)
                  setSearch('')
                  closeForms()
                }}
                className={`whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition ${
                  activeTab === tab
                    ? 'border-[#1565C0] text-[#1565C0]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {dashboardError && (
          <p
            role="alert"
            className="mt-5 border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
          >
            {dashboardError}
          </p>
        )}

        <section
          aria-label="Transport summary"
          className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {[
            {
              label: 'Total routes',
              icon: MapPin,
              value: dashboard.totalRoutes,
            },
            {
              label: 'Registered vehicles',
              icon: Bus,
              value: dashboard.totalVehicles,
            },
            {
              label: 'Assigned students',
              icon: Users,
              value: dashboard.assignedStudents,
            },
            {
              label: 'Total drivers',
              icon: Clock3,
              value: dashboard.totalDrivers,
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <article
                key={item.label}
                className="border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {item.label}
                  </span>

                  <Icon
                    size={19}
                    className="text-[#1565C0]"
                    strokeWidth={1.8}
                  />
                </div>

                <p className="mt-4 text-2xl font-semibold text-slate-900">
                  {dashboardLoading ? '…' : item.value}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {dashboardLoading
                    ? 'Loading transport data'
                    : 'From transport records'}
                </p>
              </article>
            )
          })}
        </section>

        <section className="mt-6 border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {activeTab === 'Overview'
                  ? 'Transport operations'
                  : activeTab}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {activeTab === 'Overview'
                  ? 'A central view of routes, vehicles, and student assignments.'
                  : `Manage your ${activeTab.toLowerCase()} here.`}
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${activeTab.toLowerCase()}...`}
                aria-label={`Search ${activeTab.toLowerCase()}`}
                className="h-10 w-full border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/10"
              />
            </div>
          </div>

          {showRouteForm && activeTab === 'Routes' ? (
            <form
              onSubmit={handleRouteSubmit}
              className="space-y-5 p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    New route
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Enter route details. Details are saved in this browser demo.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close route form"
                  onClick={closeForms}
                  className="flex h-9 w-9 items-center justify-center text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ['name', 'Route name', 'e.g. North Campus Route'],
                    ['code', 'Route code', 'e.g. RT-001'],
                    ['startPoint', 'Starting point', 'Enter starting point'],
                    ['destination', 'Destination', 'Enter destination'],
                  ] as const
                ).map(([field, label, placeholder]) => (
                  <label key={field} className="block">
                    <span className={labelClass}>
                      {label} <span className="text-red-600">*</span>
                    </span>

                    <input
                      required
                      value={routeForm[field]}
                      onChange={(event) => {
                        setRouteForm((current) => ({
                          ...current,
                          [field]: event.target.value,
                        }))
                        setFormMessage('')
                      }}
                      placeholder={placeholder}
                      className={inputClass}
                    />
                  </label>
                ))}

                <label className="block sm:col-span-2">
                  <span className={labelClass}>Stops, in order</span>

                  <textarea
                    value={routeForm.stops}
                    onChange={(event) => {
                      setRouteForm((current) => ({
                        ...current,
                        stops: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter one stop per line"
                    rows={3}
                    className="w-full border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/10"
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>Pickup time</span>

                  <input
                    type="time"
                    value={routeForm.pickupTime}
                    onChange={(event) => {
                      setRouteForm((current) => ({
                        ...current,
                        pickupTime: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>Drop-off time</span>

                  <input
                    type="time"
                    value={routeForm.dropTime}
                    onChange={(event) => {
                      setRouteForm((current) => ({
                        ...current,
                        dropTime: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    className={inputClass}
                  />
                </label>
              </div>

              {formMessage && (
                <p
                  role="status"
                  className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
                >
                  {formMessage}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeForms}
                  className="h-10 border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button type="submit" className={primaryButton}>
                  Validate details
                </button>
              </div>
            </form>
          ) : showVehicleForm && activeTab === 'Vehicles' ? (
            <form
              onSubmit={handleVehicleSubmit}
              className="space-y-5 p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Register vehicle
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Enter vehicle details. Details are saved in this browser demo.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close vehicle form"
                  onClick={closeForms}
                  className="flex h-9 w-9 items-center justify-center text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>
                    Registration number <span className="text-red-600">*</span>
                  </span>

                  <input
                    required
                    value={vehicleForm.registrationNumber}
                    onChange={(event) => {
                      setVehicleForm((current) => ({
                        ...current,
                        registrationNumber: event.target.value.toUpperCase(),
                      }))
                      setFormMessage('')
                    }}
                    placeholder="e.g. TS09AB1234"
                    className={inputClass}
                  />

                  <span className="mt-1 block text-xs text-slate-400">
                    Registration numbers must be unique.
                  </span>
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Vehicle type <span className="text-red-600">*</span>
                  </span>

                  <select
                    required
                    value={vehicleForm.vehicleType}
                    onChange={(event) => {
                      setVehicleForm((current) => ({
                        ...current,
                        vehicleType: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    className={inputClass}
                  >
                    <option>Bus</option>
                    <option>Mini bus</option>
                    <option>Van</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Seating capacity <span className="text-red-600">*</span>
                  </span>

                  <input
                    required
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    value={vehicleForm.capacity}
                    onChange={(event) => {
                      setVehicleForm((current) => ({
                        ...current,
                        capacity: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="e.g. 40"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>Driver name</span>

                  <input
                    value={vehicleForm.driverName}
                    onChange={(event) => {
                      setVehicleForm((current) => ({
                        ...current,
                        driverName: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter driver name"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>Driver phone</span>

                  <input
                    type="tel"
                    value={vehicleForm.driverPhone}
                    onChange={(event) => {
                      setVehicleForm((current) => ({
                        ...current,
                        driverPhone: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter contact number"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>Assigned route code</span>

                  <input
                    value={vehicleForm.routeCode}
                    onChange={(event) => {
                      setVehicleForm((current) => ({
                        ...current,
                        routeCode: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter route code when available"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Vehicle status <span className="text-red-600">*</span>
                  </span>

                  <select
                    required
                    value={vehicleForm.status}
                    onChange={(event) => {
                      setVehicleForm((current) => ({
                        ...current,
                        status: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    className={inputClass}
                  >
                    <option>Active</option>
                    <option>Maintenance</option>
                    <option>Inactive</option>
                  </select>
                </label>
              </div>

              {formMessage && (
                <p
                  role="status"
                  className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
                >
                  {formMessage}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeForms}
                  className="h-10 border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button type="submit" className={primaryButton}>
                  Validate details
                </button>
              </div>
            </form>
          ) : showAssignmentForm && activeTab === 'Assignments' ? (
            <form
              onSubmit={handleAssignmentSubmit}
              className="space-y-5 p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Assign student to transport
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Enter the assignment details. Use an existing student ID, route code, and vehicle registration.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close assignment form"
                  onClick={closeForms}
                  className="flex h-9 w-9 items-center justify-center text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>
                    Student ID <span className="text-red-600">*</span>
                  </span>

                  <input
                    required
                    value={assignmentForm.studentId}
                    onChange={(event) => {
                      setAssignmentForm((current) => ({
                        ...current,
                        studentId: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter student ID"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Route code <span className="text-red-600">*</span>
                  </span>

                  <input
                    required
                    value={assignmentForm.routeCode}
                    onChange={(event) => {
                      setAssignmentForm((current) => ({
                        ...current,
                        routeCode: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter route code"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Vehicle registration number <span className="text-red-600">*</span>
                  </span>

                  <input
                    required
                    value={assignmentForm.vehicleNumber}
                    onChange={(event) => {
                      setAssignmentForm((current) => ({
                        ...current,
                        vehicleNumber: event.target.value.toUpperCase(),
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter vehicle registration"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Assignment status <span className="text-red-600">*</span>
                  </span>

                  <select
                    required
                    value={assignmentForm.status}
                    onChange={(event) => {
                      setAssignmentForm((current) => ({
                        ...current,
                        status: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    className={inputClass}
                  >
                    <option>Scheduled</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Pickup stop <span className="text-red-600">*</span>
                  </span>

                  <input
                    required
                    value={assignmentForm.pickupStop}
                    onChange={(event) => {
                      setAssignmentForm((current) => ({
                        ...current,
                        pickupStop: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter pickup stop"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Drop-off stop <span className="text-red-600">*</span>
                  </span>

                  <input
                    required
                    value={assignmentForm.dropoffStop}
                    onChange={(event) => {
                      setAssignmentForm((current) => ({
                        ...current,
                        dropoffStop: event.target.value,
                      }))
                      setFormMessage('')
                    }}
                    placeholder="Enter drop-off stop"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Start date <span className="text-red-600">*</span>
                  </span>

                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      required
                      type="date"
                      value={assignmentForm.startDate}
                      onChange={(event) => {
                        setAssignmentForm((current) => ({
                          ...current,
                          startDate: event.target.value,
                        }))
                        setFormMessage('')
                      }}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </label>

                <label className="block">
                  <span className={labelClass}>End date (optional)</span>

                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="date"
                      min={assignmentForm.startDate || undefined}
                      value={assignmentForm.endDate}
                      onChange={(event) => {
                        setAssignmentForm((current) => ({
                          ...current,
                          endDate: event.target.value,
                        }))
                        setFormMessage('')
                      }}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </label>
              </div>

              <div className="border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                <strong className="font-medium text-slate-800">
                  Scheduling note:
                </strong>{' '}
                This form checks that the end date is not before the start date.
                Overlapping assignments must be checked against existing records by the backend before saving.
              </div>

              {formMessage && (
                <p
                  role="status"
                  className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
                >
                  {formMessage}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeForms}
                  className="h-10 border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button type="submit" className={primaryButton}>
                  Validate assignment
                </button>
              </div>
            </form>
          ) : activeTab === 'Routes' ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {routeColumns.map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className="border-b border-slate-200 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {listsLoading ? (
                    <tr>
                      <td
                        colSpan={routeColumns.length}
                        className="p-5 text-sm text-slate-500"
                      >
                        Loading routes...
                      </td>
                    </tr>
                  ) : listsError ? (
                    <tr>
                      <td
                        colSpan={routeColumns.length}
                        className="p-5 text-sm text-red-600"
                      >
                        {listsError}
                      </td>
                    </tr>
                  ) : transportRoutes.filter((route) =>
                      Object.values(route).some((value) =>
                        String(value ?? '')
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      ),
                    ).length === 0 ? (
                    <tr>
                      <td
                        colSpan={routeColumns.length}
                        className="p-5 text-sm text-slate-500"
                      >
                        {search.trim()
                          ? 'No matching routes.'
                          : 'No routes found.'}
                      </td>
                    </tr>
                  ) : (
                    transportRoutes
                      .filter((route) =>
                        Object.values(route).some((value) =>
                          String(value ?? '')
                            .toLowerCase()
                            .includes(search.toLowerCase()),
                        ),
                      )
                      .map((route) => (
                        <tr
                          key={route.id}
                          className="border-b border-slate-100"
                        >
                          {[
                            route.routeCode,
                            route.routeName,
                            route.startingPoint,
                            route.destination,
                            '—',
                            '—',
                          ].map((value, index) => (
                            <td
                              key={index}
                              className="px-5 py-4 text-sm text-slate-700"
                            >
                              {value ?? '—'}
                            </td>
                          ))}
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          ) : activeTab === 'Vehicles' ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {vehicleColumns.map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className="border-b border-slate-200 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {listsLoading ? (
                    <tr>
                      <td
                        colSpan={vehicleColumns.length}
                        className="p-5 text-sm text-slate-500"
                      >
                        Loading vehicles...
                      </td>
                    </tr>
                  ) : listsError ? (
                    <tr>
                      <td
                        colSpan={vehicleColumns.length}
                        className="p-5 text-sm text-red-600"
                      >
                        {listsError}
                      </td>
                    </tr>
                  ) : transportVehicles.filter((vehicle) =>
                      Object.values(vehicle).some((value) =>
                        String(value ?? '')
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      ),
                    ).length === 0 ? (
                    <tr>
                      <td
                        colSpan={vehicleColumns.length}
                        className="p-5 text-sm text-slate-500"
                      >
                        {search.trim()
                          ? 'No matching vehicles.'
                          : 'No vehicles found.'}
                      </td>
                    </tr>
                  ) : (
                    transportVehicles
                      .filter((vehicle) =>
                        Object.values(vehicle).some((value) =>
                          String(value ?? '')
                            .toLowerCase()
                            .includes(search.toLowerCase()),
                        ),
                      )
                      .map((vehicle) => (
                        <tr
                          key={vehicle.id}
                          className="border-b border-slate-100"
                        >
                          {[
                            vehicle.registrationNumber,
                            vehicle.vehicleType,
                            vehicle.seatingCapacity,
                            '—',
                            '—',
                            vehicle.status,
                          ].map((value, index) => (
                            <td
                              key={index}
                              className="px-5 py-4 text-sm text-slate-700"
                            >
                              {value ?? '—'}
                            </td>
                          ))}
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          ) : activeTab === 'Assignments' ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {assignmentColumns.map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className="border-b border-slate-200 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {listsLoading ? (
                    <tr>
                      <td
                        colSpan={assignmentColumns.length}
                        className="p-5 text-sm text-slate-500"
                      >
                        Loading assignments...
                      </td>
                    </tr>
                  ) : listsError ? (
                    <tr>
                      <td
                        colSpan={assignmentColumns.length}
                        className="p-5 text-sm text-red-600"
                      >
                        {listsError}
                      </td>
                    </tr>
                  ) : transportAssignments.filter((assignment) =>
                      Object.values(assignment).some((value) =>
                        String(value ?? '')
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      ),
                    ).length === 0 ? (
                    <tr>
                      <td
                        colSpan={assignmentColumns.length}
                        className="p-5 text-sm text-slate-500"
                      >
                        {search.trim()
                          ? 'No matching assignments.'
                          : 'No student assignments found.'}
                      </td>
                    </tr>
                  ) : (
                    transportAssignments
                      .filter((assignment) =>
                        Object.values(assignment).some((value) =>
                          String(value ?? '')
                            .toLowerCase()
                            .includes(search.toLowerCase()),
                        ),
                      )
                      .map((assignment) => (
                        <tr
                          key={assignment.id}
                          className="border-b border-slate-100"
                        >
                          {[
                            `${assignment.student?.firstName ?? ''} ${assignment.student?.lastName ?? ''}`.trim() ||
                              assignment.student?.admissionNumber ||
                              assignment.studentId,
                            assignment.route?.routeName ?? '—',
                            '—',
                            assignment.pickupStop?.stopName ?? '—',
                            assignment.dropoffStop?.stopName ?? '—',
                            assignment.startDate
                              ? String(assignment.startDate).slice(0, 10)
                              : '—',
                            assignment.endDate
                              ? String(assignment.endDate).slice(0, 10)
                              : '—',
                            assignment.status,
                          ].map((value, index) => (
                            <td
                              key={index}
                              className="px-5 py-4 text-sm text-slate-700"
                            >
                              {value ?? '—'}
                            </td>
                          ))}
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Routes
                  </h3>

                  {transportRoutes.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      No routes found.
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-slate-100">
                      {transportRoutes.map((route) => (
                        <div key={route.id} className="py-3">
                          <p className="text-sm font-medium text-slate-900">
                            {route.routeName ??
                              route.routeCode ??
                              'Unnamed route'}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {route.routeCode ?? '—'} ·{' '}
                            {route.startingPoint ?? '—'} to{' '}
                            {route.destination ?? '—'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Vehicles
                  </h3>

                  {transportVehicles.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      No vehicles found.
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-slate-100">
                      {transportVehicles.map((vehicle) => (
                        <div key={vehicle.id} className="py-3">
                          <p className="text-sm font-medium text-slate-900">
                            {vehicle.registrationNumber}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {vehicle.vehicleType} · Capacity:{' '}
                            {vehicle.seatingCapacity ?? '—'} ·{' '}
                            {vehicle.status ?? '—'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-semibold text-slate-900">
                  Student transport assignments
                </h3>

                {transportAssignments.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    No student transport assignments found.
                  </p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left">
                      <thead className="bg-slate-50">
                        <tr>
                          {[
                            'Student',
                            'Route',
                            'Pickup',
                            'Drop-off',
                            'Status',
                          ].map((heading) => (
                            <th
                              key={heading}
                              className="border-b border-slate-200 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {transportAssignments.map((assignment) => (
                          <tr
                            key={assignment.id}
                            className="border-b border-slate-100"
                          >
                            {[
                              assignment.student?.name ??
                                assignment.student?.fullName ??
                                assignment.studentId ??
                                '—',
                              assignment.route?.routeName ??
                                assignment.route?.routeCode ??
                                assignment.routeCode ??
                                '—',
                              assignment.pickupStop?.stopName ??
                                assignment.pickupStop ??
                                '—',
                              assignment.dropoffStop?.stopName ??
                                assignment.dropoffStop ??
                                '—',
                              assignment.status ?? '—',
                            ].map((value, index) => (
                              <td
                                key={index}
                                className="px-4 py-3 text-sm text-slate-700"
                              >
                                {String(value)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <p className="mt-4 text-xs text-slate-400">
          Transport lists load from the connected backend. Creating and editing
          records is not connected yet.
        </p>
      </div>
    </main>
  )
}