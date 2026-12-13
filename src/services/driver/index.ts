import Api from "@/utils/api";
import type {
  ICreateRefundPayload,
  IDriverDashboard,
  IDriverOnboardingDetails,
  IDriverRepair,
  IDriverReports,
  IDriverVerification,
  IVehicleAssignmentRecord,
  IVehicleOption,
  IWeeklyRefund,
} from "./types";

/**
 * Driver-facing endpoints on darahaul-api.
 * Onboarding and fault reports are multipart (FormData) — the axios
 * instance strips Content-Type automatically for FormData bodies.
 */
const DriverService = {
  /** POST /driver/onboarding — 3-step application with file uploads. */
  submitOnboarding(formData: FormData) {
    return Api.post<{ message: string; verificationStatus: string }>(
      "/driver/onboarding",
      formData,
    );
  },

  /** GET /driver/profile — full onboarding details. */
  getProfile() {
    return Api.get<IDriverOnboardingDetails>("/driver/profile");
  },

  /** GET /driver/dashboard — assigned vehicle + assignment info. */
  getDashboard() {
    return Api.get<IDriverDashboard>("/driver/dashboard");
  },

  /** GET /driver/refunds — weekly refund history. */
  listRefunds() {
    return Api.get<IWeeklyRefund[]>("/driver/refunds");
  },

  /** POST /driver/refunds — submit a weekly refund. */
  createRefund(payload: ICreateRefundPayload) {
    return Api.post<IWeeklyRefund>("/driver/refunds", payload);
  },

  /** GET /driver/repairs — fault reports submitted by this driver. */
  listRepairs() {
    return Api.get<IDriverRepair[]>("/driver/repairs");
  },

  /** POST /driver/repairs — report the assigned vehicle faulty. */
  reportFault(formData: FormData) {
    return Api.post<IDriverRepair>("/driver/repairs", formData);
  },

  // ---------------- Admin verification ----------------

  /** GET /admin/drivers?status=Pending — verification queue. */
  listVerifications(status: string = "Pending") {
    return Api.get<IDriverVerification[]>(
      `/admin/drivers?status=${encodeURIComponent(status)}`,
    );
  },

  /** GET /admin/drivers/:driverId — single verification detail. */
  getVerification(driverId: string) {
    return Api.get<IDriverVerification>(`/admin/drivers/${driverId}`);
  },

  /** POST /admin/drivers/:driverId/review — approve or reject. */
  reviewDriver(
    driverId: string,
    payload: { action: "APPROVE" | "REJECT"; reason?: string },
  ) {
    return Api.post<IDriverVerification>(
      `/admin/drivers/${driverId}/review`,
      payload,
    );
  },

  /** GET /admin/vehicles — vehicles available for driver assignment. */
  listVehicles() {
    return Api.get<IVehicleOption[]>("/admin/vehicles");
  },

  /** GET /admin/driver-reports — all drivers' refunds + fault reports. */
  getDriverReports() {
    return Api.get<IDriverReports>("/admin/driver-reports");
  },

  /** POST /admin/weekly-payments/:id/confirm — mark payment received. */
  confirmWeeklyPayment(id: string) {
    return Api.post(`/admin/weekly-payments/${id}/confirm`, {});
  },

  /** POST /admin/weekly-payments/:id/dispute — mark payment disputed. */
  disputeWeeklyPayment(id: string, reason?: string) {
    return Api.post(`/admin/weekly-payments/${id}/dispute`, { reason });
  },

  /** GET /admin/vehicle-assignments — all assignments across drivers. */
  listVehicleAssignments() {
    return Api.get<IVehicleAssignmentRecord[]>("/admin/vehicle-assignments");
  },

  /** GET /admin/drivers/:driverId/assignments — assignment history. */
  listDriverAssignments(driverId: string) {
    return Api.get<IVehicleAssignmentRecord[]>(
      `/admin/drivers/${driverId}/assignments`,
    );
  },

  /** POST /admin/drivers/:driverId/assign-vehicle — assign or reassign. */
  assignVehicle(
    driverId: string,
    payload: { vehicle_id: string; weekly_payment?: number },
  ) {
    return Api.post<IVehicleAssignmentRecord>(
      `/admin/drivers/${driverId}/assign-vehicle`,
      payload,
    );
  },
};

export default DriverService;
