export type { Booking, BookingStatus, PaymentStatus, BookingStats } from "./bookings";

export interface ServiceOption {
  duration: number;
  price: number;
}

export interface ServiceItem {
  id: string;
  businessRef?: number;
  name: string;
  category: string;
  description: string;
  options: ServiceOption[];
  isActive?: boolean;
}

export interface SelectedService {
  serviceId: string;
  name: string;
  duration: number;
  price: number;
}

export interface TopService {
  name: string;
  bookings: number;
  revenue: number;
}

export type PaymentMethod =
  | "upi"
  | "cash"
  | "card"
  | "other"
  | "UPI"
  | "Cash"
  | "Card"
  | "Other";

export type InvoicePaymentStatus =
  | "paid"
  | "unpaid"
  | "void"
  | "pending"
  | "refunded"
  | "Paid"
  | "Unpaid"
  | "Pending"
  | "Refunded";

export interface InvoiceItem {
  description: string;
  qty: number;
  rate: number;
  amount: number;
  sacCode?: string;
}

export interface Invoice {
  id: string;
  rawId?: number;
  invoiceNumber: string;
  businessRef?: number;
  bookingId?: number;
  customerName: string;
  customerPhone?: string;
  therapist?: string;
  serviceDate?: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  taxableAmount?: number;
  gstRate: number;
  cgst?: number;
  sgst?: number;
  gstAmount?: number;
  roundOff?: number;
  total: number;
  totalAmount?: number;
  paymentStatus: InvoicePaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  paidAt?: string;
  notes?: string;
  createdAt?: string;
}

export interface BillingSettings {
  businessRef?: number;
  businessName: string;
  upiId: string;
  upiPayeeName: string;
  invoicePrefix: string;
  startingInvoiceNumber: number;
  sacCode: string;
  footerNote: string;
  email: string;
  gstin: string;
  address: string;
  phone: string;
  defaultGstRate: number;
  gstInclusive: boolean;
}

export interface PaymentStats {
  todayCollection: number;
  todayPaidCount: number;
  monthCollection: number;
  monthGst: number;
  unpaidTotal: number;
  unpaidCount: number;
  averageTicket: number;
}
