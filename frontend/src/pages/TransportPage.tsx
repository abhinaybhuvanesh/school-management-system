import { useState } from 'react'
import {
  Bus,
  MapPin,
  Users,
  Clock3,
  Search,
  Plus,
  X,
  Route as RouteIcon,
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

  function handleRouteSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormMessage(
      'The form is valid, but route saving is not connected yet. No data has been saved.',
    )
  }

  function handleVehicleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormMessage(
      'The form is valid, but vehicle saving is not connected yet. No data has been saved.',
    )
  }

  function handleAssignmentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      assignmentForm.startDate &&
      assignmentForm.endDate &&
      assignmentForm.endDate < assignmentForm.startDate
    ) {
      setFormMessage('End date must be on or after the start date.')
      return
    }

    setFormMessage(
      'The form is valid, but assignment saving is not connected yet. No data has been saved.',
    )
  }

  const primaryButton =
  'inline-flex h-10 items-center justify-center gap-2 border border-[#1966C5] bg-[#1966C5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#154A9B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565C0] disabled:cursor-not-allowed disabled:opacity-60'

const inputClass =
  'h-10 w-full border border-[#D8E4F0] bg-white px-3 text-sm text-[#0F1A2A] outline-none placeholder:text-slate-400 focus:border-[#1565C0] focus:ring-2 focus:ring-[#1565C0]/10'

const labelClass = 'mb-1.5 block text-sm font-medium text-[#243247]'

  function renderEmptyState(
    icon: 'route' | 'vehicle' | 'assignment' | 'overview',
    title: string,
    description: string,
    action?: { label: string; onClick: () => void },
  ) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center border border-[#D8E4F0] bg-[#F5F9FE] text-[#1565C0]">
          {icon === 'route' && <MapPin size={22} />}
          {icon === 'vehicle' && <Bus size={22} />}
          {icon === 'assignment' && <Users size={22} />}
          {icon === 'overview' && <RouteIcon size={22} />}
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          {description}
        </p>

        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="mt-4 inline-flex h-9 items-center gap-2 border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus size={16} />
            {action.label}
          </button>
        )}
      </div>
    )
  }

  return (
    <main className="min-h-full p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#1565C0]">School Management</p>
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

        <section
          aria-label="Transport summary"
          className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {[
            { label: 'Total routes', icon: MapPin },
            { label: 'Registered vehicles', icon: Bus },
            { label: 'Assigned students', icon: Users },
            { label: 'Active schedules', icon: Clock3 },
          ].map((item) => {
            const Icon = item.icon

            return (
              <article
                key={item.label}
                className="border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{item.label}</span>
                  <Icon
                    size={19}
                    className="text-[#1565C0]"
                    strokeWidth={1.8}
                  />
                </div>
                <p className="mt-4 text-2xl font-semibold text-slate-900">—</p>
                <p className="mt-1 text-xs text-slate-400">
                  Awaiting backend data
                </p>
              </article>
            )
          })}
        </section>

        <section className="mt-6 border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {activeTab === 'Overview' ? 'Transport operations' : activeTab}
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
            <form onSubmit={handleRouteSubmit} className="space-y-5 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">New route</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Enter route details. Saving will be enabled after API integration.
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
                    Enter vehicle details. Saving will be enabled after API integration.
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
                    Uniqueness must be enforced by the backend.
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
                    Enter the assignment details. Student, route, and vehicle selectors can be connected to real records when the APIs are ready.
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
                <strong className="font-medium text-slate-800">Scheduling note:</strong>{' '}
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
                  <tr>
                    <td colSpan={routeColumns.length} className="p-0">
                      {renderEmptyState(
                        'route',
                        search.trim() ? 'No matching routes' : 'No routes to display',
                        search.trim()
                          ? 'Try a different search term.'
                          : 'Routes will appear here when the transport API is connected.',
                        !search.trim()
                          ? { label: 'Add route', onClick: openRouteForm }
                          : undefined,
                      )}
                    </td>
                  </tr>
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
                  <tr>
                    <td colSpan={vehicleColumns.length} className="p-0">
                      {renderEmptyState(
                        'vehicle',
                        search.trim() ? 'No matching vehicles' : 'No vehicles to display',
                        search.trim()
                          ? 'Try a different search term.'
                          : 'Vehicles will appear here when the transport API is connected.',
                        !search.trim()
                          ? { label: 'Add vehicle', onClick: openVehicleForm }
                          : undefined,
                      )}
                    </td>
                  </tr>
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
                  <tr>
                    <td colSpan={assignmentColumns.length} className="p-0">
                      {renderEmptyState(
                        'assignment',
                        search.trim()
                          ? 'No matching assignments'
                          : 'No assignments to display',
                        search.trim()
                          ? 'Try a different search term.'
                          : 'Student transport assignments will appear here when the API is connected.',
                        !search.trim()
                          ? {
                              label: 'Assign student',
                              onClick: openAssignmentForm,
                            }
                          : undefined,
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            renderEmptyState(
              'overview',
              'No overview to display',
              'Transport records will appear here once the backend data source is connected.',
            )
          )}
        </section>

        <p className="mt-4 text-xs text-slate-400">
          Transport data is not connected yet. No records are being saved at this stage.
        </p>
      </div>
    </main>
  )
}