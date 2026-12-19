export type MembershipStatus = 'active' | 'expiring' | 'expired' | 'inactive' | 'cancelled' | 'frozen';
export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Other';
export type PaymentType = 'New Membership' | 'Membership Renewal' | 'Partial Payment' | 'Pending Dues' | 'Other';

export interface Plan {
  id: string;
  name: string;
  durationMonths: number;
  price: number;
  description: string;
  active: boolean;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  address: string;
  planId: string;
  planName: string;
  joiningDate: string;
  startDate: string;
  endDate: string;
  trainerId: string;
  trainerName: string;
  totalAmount: number;
  discount: number;
  amountPaid: number;
  remainingAmount: number;
  paymentMethod: PaymentMethod;
  status: MembershipStatus;
  freezeUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  transactionId: string;
  memberId: string;
  memberName: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  type: PaymentType;
  notes: string;
  remainingBalance: number;
}

export interface Attendance {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  checkInTime: string;
}

export interface Renewal {
  id: string;
  memberId: string;
  planId: string;
  planName: string;
  startDate: string;
  endDate: string;
  amount: number;
  date: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  method: PaymentMethod;
  description: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  interestedPlan: string;
  enquiryDate: string;
  followUpDate: string;
  notes: string;
  status: 'New' | 'Contacted' | 'Interested' | 'Joined' | 'Not Interested';
}

export interface Trainer {
  id: string;
  name: string;
  phone: string;
  email: string;
  specialization: string;
  joiningDate: string;
  salary: number;
  active: boolean;
}

export interface GymSettings {
  gymName: string;
  logo: string;
  phone: string;
  address: string;
  email: string;
  currency: string;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY';
  theme: 'Light' | 'Dark' | 'System';
  notificationsEnabled: boolean;
}

export interface GymData {
  members: Member[];
  plans: Plan[];
  payments: Payment[];
  attendances: Attendance[];
  renewals: Renewal[];
  expenses: Expense[];
  enquiries: Enquiry[];
  trainers: Trainer[];
  settings: GymSettings;
}
