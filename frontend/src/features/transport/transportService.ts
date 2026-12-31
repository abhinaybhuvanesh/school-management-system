const ROUTES_KEY = 'school_demo_transport_routes_v1'
const VEHICLES_KEY = 'school_demo_transport_vehicles_v1'
const ASSIGNMENTS_KEY = 'school_demo_transport_assignments_v1'

type Item = Record<string, any>
const id = () => globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}-${Math.random()}`
function read(key: string, seed: Item[]): Item[] {
  try {
    const saved = localStorage.getItem(key)
    if (saved) return JSON.parse(saved)
    localStorage.setItem(key, JSON.stringify(seed))
  } catch { return seed }
  return seed
}
function write(key: string, rows: Item[]) { localStorage.setItem(key, JSON.stringify(rows)) }
const routeSeed: Item[] = [
  { id: 'route-demo-1', branchId: '11111111-1111-4111-8111-111111111111', routeCode: 'RT-001', routeName: 'Madhapur Route', startingPoint: 'Madhapur', destination: 'School Campus', stops: ['Madhapur', 'HITEC City', 'Kondapur'], pickupTime: '07:30', dropTime: '16:00', status: 'Active' },
  { id: 'route-demo-2', branchId: '11111111-1111-4111-8111-111111111111', routeCode: 'RT-002', routeName: 'Kukatpally Route', startingPoint: 'Kukatpally', destination: 'School Campus', stops: ['Kukatpally', 'KPHB', 'Miyapur'], pickupTime: '07:15', dropTime: '16:15', status: 'Active' },
]
const vehicleSeed: Item[] = [
  { id: 'vehicle-demo-1', branchId: '11111111-1111-4111-8111-111111111111', registrationNumber: 'TS09AB1234', vehicleType: 'Bus', seatingCapacity: 40, driverName: 'Ramesh Kumar', driverPhone: '9876543210', routeCode: 'RT-001', status: 'Active' },
  { id: 'vehicle-demo-2', branchId: '11111111-1111-4111-8111-111111111111', registrationNumber: 'TS09CD5678', vehicleType: 'Mini bus', seatingCapacity: 24, driverName: 'Suresh Rao', driverPhone: '9876543211', routeCode: 'RT-002', status: 'Active' },
]
const assignmentSeed: Item[] = [
  { id: 'assignment-demo-1', studentId: 'demo-student-1', student: { firstName: 'Aarav', lastName: 'Sharma', name: 'Aarav Sharma' }, routeCode: 'RT-001', route: { routeName: 'Madhapur Route' }, vehicleNumber: 'TS09AB1234', pickupStop: 'Madhapur', dropoffStop: 'School Campus', startDate: '2026-06-01', endDate: '', status: 'Active' },
  { id: 'assignment-demo-2', studentId: 'demo-student-2', student: { firstName: 'Ananya', lastName: 'Reddy', name: 'Ananya Reddy' }, routeCode: 'RT-002', route: { routeName: 'Kukatpally Route' }, vehicleNumber: 'TS09CD5678', pickupStop: 'Kukatpally', dropoffStop: 'School Campus', startDate: '2026-06-01', endDate: '', status: 'Active' },
]
const routes = () => read(ROUTES_KEY, routeSeed)
const vehicles = () => read(VEHICLES_KEY, vehicleSeed)
const assignments = () => read(ASSIGNMENTS_KEY, assignmentSeed)
const response = (data: Item[]) => ({ data: { success: true, data } })

export const transportService = {
  getDashboard: async () => ({ data: { data: { totalVehicles: vehicles().length, totalRoutes: routes().length, totalDrivers: new Set(vehicles().map(v => v.driverName).filter(Boolean)).size, assignedStudents: assignments().length } } }),
  getRoutes: async () => response(routes()),
  getVehicles: async () => response(vehicles()),
  getStudentAssignments: async () => response(assignments()),
  createRoute: async (payload: Item) => {
    const rows = routes()
    if (rows.some(row => row.routeCode?.toLowerCase() === String(payload.routeCode).toLowerCase())) throw new Error('Route code already exists.')
    const row = { id: id(), ...payload, stops: [], status: 'Active' }
    rows.push(row); write(ROUTES_KEY, rows); return response([row])
  },
  createVehicle: async (payload: Item) => {
    const rows = vehicles()
    if (rows.some(row => row.registrationNumber?.toLowerCase() === String(payload.registrationNumber).toLowerCase())) throw new Error('Vehicle registration already exists.')
    const row = { id: id(), ...payload, status: 'Active' }
    rows.push(row); write(VEHICLES_KEY, rows); return response([row])
  },
  createStudentAssignment: async (payload: Item) => {
    const rows = assignments()
    const row = { id: id(), ...payload, student: { name: payload.studentId }, route: { routeName: payload.routeCode } }
    rows.push(row); write(ASSIGNMENTS_KEY, rows); return response([row])
  },
}
