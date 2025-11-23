

export enum LeadStatus {
  NEW = 'NEW',
  FOLLOW_UP = 'FOLLOW_UP',
  HOT = 'HOT',
  PROPOSAL = 'PROPOSAL',
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED'
}

export enum LeadSource {
  FACEBOOK = 'Facebook',
  GOOGLE = 'Google Ads',
  REFERRAL = 'Referral',
  WALKIN = 'Walk-In'
}

export interface Lead {
  id: string;
  name: string;
  jobTitle: string;
  city?: string;
  
  // Financials
  billValue?: number;
  franchiseFee?: number;
  adFee?: number;
  totalValue?: number;

  phone: string;
  email: string;
  source: LeadSource;
  status: LeadStatus;
  priority: 'HOT' | 'WARM' | 'COLD';
  lastContact?: string;
  nextFollowUp?: string; // ISO Date string
  notes: string;
  assignedTo: string;
}

export interface CallLog {
  id: string;
  leadId: string;
  timestamp: string;
  durationSeconds: number;
  outcome: 'CONNECTED' | 'MISSED' | 'BUSY' | 'VOICEMAIL';
  summary?: string;
}

export interface DashboardStats {
  totalDue: number;
  pending: number;
  completed: number;
  productivityScore: number;
  revenueForecast: number;
}

export type ViewMode = 'DASHBOARD' | 'LEADS' | 'ATTENDANCE' | 'EMPLOYEES' | 'SETTINGS' | 'REPORTS';

// Attendance Types
export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  HALF_DAY = 'HALF_DAY',
  LEAVE = 'LEAVE',
  LATE = 'LATE'
}

export interface GeoLocation {
  lat: number;
  lng: number;
  address?: string;
  accuracy?: number;
}

export interface AttendanceRecord {
  id: string;
  employeeName?: string;
  date: string; // ISO Date YYYY-MM-DD
  checkInTime?: string; // ISO Full Timestamp
  checkOutTime?: string; // ISO Full Timestamp
  locationIn?: GeoLocation;
  locationOut?: GeoLocation;
  selfieIn?: string; // Base64 string
  selfieOut?: string; // Base64 string
  status: AttendanceStatus;
  isSynced: boolean;
  workDuration?: number; // Minutes
}

// Employee Types
export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  branch?: string;
  paymentCycle: string;
  salary: number;
  joiningDate: string;
  aadharNumber: string;
  panNumber: string;
  bankAccount: string;
  ifscCode: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ONBOARDING';
  workingHours?: 'Fixed' | 'Flexible';
  documents?: string[]; // mock array of file names
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  zone: string;
}
