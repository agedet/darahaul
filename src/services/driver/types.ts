/** Types for the driver-facing API (darahaul-api /driver/*). */

import type { DriverVerificationStatus } from "../auth/types";

export interface IDriverOnboardingDetails {
  id: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string | null;
  licenseNumber?: string | null;
  address?: string | null;
  emergencyPhone?: string | null;
  emergencyContactName?: string | null;
  dateOfBirth?: string | null;
  middleName?: string | null;
  age?: number | null;
  gender?: string | null;
  height?: string | null;
  bloodGroup?: string | null;
  passportPhotoUrl?: string | null;
  verificationStatus: DriverVerificationStatus;
  onboardingSubmittedAt?: string | null;
  verifiedAt?: string | null;
  rejectionReason?: string | null;
  email?: string | null;
  documents: IDriverDocument[];
  contacts: IDriverContact[];
}

export interface IDriverDocument {
  id: string;
  type: "National_Id" | "Passport" | "Drivers_License";
  documentNumber?: string | null;
  issuingCountry?: string | null;
  fileUrl: string;
  status: DriverVerificationStatus;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
}

export interface IDriverContact {
  id: string;
  type: "Referee" | "Guarantor";
  fullName: string;
  phoneNumber: string;
  relationship?: string | null;
}

export interface IDriverDashboard {
  driver: { id: string; verificationStatus: DriverVerificationStatus };
  vehicle: {
    id: string;
    plateNumber: string;
    make: string;
    model: string;
    year?: number | null;
    color?: string | null;
    status: string;
    currentMileage: number;
  } | null;
  assignment: {
    id: string;
    weeklyPayment: number | string;
    startDate: string;
    endDate?: string | null;
    startOdometer?: number | null;
  } | null;
}

export interface IWeeklyRefund {
  id: string;
  weekStartDate: string;
  weekEndDate: string;
  amount: number | string;
  status: "Pending" | "Confirmed" | "Rejected";
  notes?: string | null;
  submittedAt: string;
  vehicle?: { plateNumber: string; make: string; model: string } | null;
}

export interface ICreateRefundPayload {
  amount: number;
  week_start_date?: string;
  notes?: string;
}

export interface IDriverRepair {
  id: string;
  issueCategory: string;
  description: string;
  photos: string[];
  status: string;
  reportedAt: string;
  vehicle?: { plateNumber: string; make: string; model: string } | null;
}

export interface IVehicleAssignmentRecord {
  id: string;
  driverId?: string;
  driverName?: string | null;
  vehicleId?: string;
  vehicle?: {
    plateNumber: string;
    make: string;
    model: string;
  } | null;
  weeklyPayment: number | string;
  startDate: string;
  endDate?: string | null;
  status: string;
  assignedById?: string | null;
  assignedByName?: string | null;
  assignedAt?: string | null;
}

export interface IVehicleOption {
  id: string;
  plateNumber: string;
  make: string;
  model: string;
  year?: number | null;
  color?: string | null;
  status: string;
  currentDriverName?: string | null;
  activeAssignment?: {
    id: string;
    driverId: string;
    weeklyPayment: number | string;
    startDate: string;
    assignedByName?: string | null;
    assignedAt?: string | null;
  } | null;
}

export interface IVerificationRecordVehicle {
  plateNumber: string;
  make: string;
  model: string;
  label?: string | null;
}

export interface IWeeklyRefundReport {
  id: string;
  driverId?: string;
  driverName?: string | null;
  vehicle?: IVerificationRecordVehicle | null;
  weekStartDate: string;
  weekEndDate: string;
  amount: number | string;
  status: string;
  notes?: string | null;
  submittedAt: string;
  confirmedAt?: string | null;
  confirmedByName?: string | null;
  disputedAt?: string | null;
  disputeReason?: string | null;
}

export interface IRepairReport {
  id: string;
  driverName?: string | null;
  vehicle?: IVerificationRecordVehicle | null;
  issueCategory: string;
  description: string;
  status: string;
  estimateCost?: number | string | null;
  finalCost?: number | string | null;
  reportedAt: string;
}

export interface IDriverReports {
  refunds: IWeeklyRefundReport[];
  repairs: IRepairReport[];
}

export interface IDriverVerification {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  middleName?: string | null;
  email: string;
  phoneNumber: string;
  age?: number | null;
  gender?: string | null;
  height?: string | null;
  bloodGroup?: string | null;
  passportPhotoUrl?: string | null;
  licenseNumber?: string | null;
  address?: string | null;
  emergencyPhone?: string | null;
  emergencyContactName?: string | null;
  verificationStatus: DriverVerificationStatus;
  onboardingSubmittedAt?: string | null;
  verifiedAt?: string | null;
  rejectionReason?: string | null;
  documents: IDriverDocument[];
  contacts: IDriverContact[];
  assignments?: IVehicleAssignmentRecord[];
  refunds?: Array<{
    id: string;
    driverName?: string | null;
    vehicle?: IVerificationRecordVehicle | null;
    weekStartDate: string;
    weekEndDate: string;
    amount: number | string;
    status: string;
    submittedAt: string;
  }>;
  repairs?: Array<{
    id: string;
    driverName?: string | null;
    vehicle?: IVerificationRecordVehicle | null;
    issueCategory: string;
    description: string;
    status: string;
    reportedAt: string;
  }>;
}
