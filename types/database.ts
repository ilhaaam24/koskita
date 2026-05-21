export type RoomType = "putra" | "putri" | "campur"
export type RoomStatus = "available" | "occupied" | "maintenance"
export type DiscountType = "percent" | "fixed"
export type PromoStatus = "active" | "inactive"
export type TenantStatus = "active" | "inactive"
export type RentalStatus = "active" | "completed" | "terminated"
export type InvoiceStatus = "unpaid" | "paid" | "overdue" | "cancelled"
export type ExpenseCategory = "electricity" | "water" | "salary" | "repair" | "other"
export type MaintenanceStatus = "pending" | "on_progress" | "solved" | "cancelled"
export type IdType = "ktp" | "ktm" | "other"

export interface Room {
  id: string
  room_number: string
  name: string
  type: RoomType
  description: string | null
  price: number
  size_sqm: number | null
  floor: number | null
  status: RoomStatus
  facilities: string[] // stored as JSONB array of strings
  is_featured: boolean
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface RoomImage {
  id: string
  room_id: string
  storage_path: string
  url: string
  is_primary: boolean
  order_index: number
  created_at: string
}

export interface Promo {
  id: string
  name: string
  description: string | null
  discount_type: DiscountType
  discount_value: number
  start_date: string // DATE
  end_date: string // DATE
  is_all_rooms: boolean
  status: PromoStatus
  created_at: string
}

export interface PromoRoom {
  promo_id: string
  room_id: string
}

export interface Tenant {
  id: string
  full_name: string
  phone: string
  email: string | null
  origin_address: string | null
  id_type: IdType | null
  id_number: string | null
  id_photo_url: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  status: TenantStatus
  created_at: string
}

export interface Rental {
  id: string
  tenant_id: string
  room_id: string
  start_date: string
  end_date: string
  duration_months: number
  monthly_price: number
  deposit_amount: number
  status: RentalStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  rental_id: string
  tenant_id: string
  room_id: string
  invoice_number: string
  amount: number
  due_date: string
  billing_period_start: string
  billing_period_end: string
  status: InvoiceStatus
  paid_at: string | null
  payment_method: string | null
  payment_proof_url: string | null
  notes: string | null
  created_at: string
}

export interface Expense {
  id: string
  category: ExpenseCategory
  amount: number
  expense_date: string
  description: string | null
  receipt_url: string | null
  created_at: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string | null
  phone: string | null
  message: string
  is_read: boolean
  created_at: string
}

export interface MaintenanceTicket {
  id: string
  tenant_id: string
  room_id: string
  category: string | null
  title: string
  description: string | null
  photo_url: string | null
  status: MaintenanceStatus
  admin_notes: string | null
  resolved_at: string | null
  created_at: string
}
