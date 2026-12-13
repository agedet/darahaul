import Api from "@/utils/api";
import type { FleetVehicle, FleetVehicleStatus } from "@/lib/types";

/**
 * Fleet vehicle endpoints on darahaul-api (`/admin/vehicles`).
 * Create/update are multipart (FormData) so vehicle images can be uploaded.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const withBaseUrl = (url: string) =>
  url.startsWith("/") ? `${API_BASE}${url}` : url;

interface IApiVehicle {
  id: string;
  name: string;
  category: string;
  description: string;
  make: string;
  model: string;
  year: number | null;
  color: string | null;
  plateNumber: string;
  images: string[];
  status: FleetVehicleStatus;
  vehicleStatus?: string;
  currentDriverId: string | null;
  currentDriverName?: string | null;
  createdAt: string;
  updatedAt: string;
}

const toFleetVehicle = (v: IApiVehicle): FleetVehicle => ({
  id: v.id,
  name: v.name,
  category: v.category,
  description: v.description,
  make: v.make,
  model: v.model,
  year: v.year ?? undefined,
  plateNumber: v.plateNumber,
  color: v.color ?? undefined,
  images: (v.images ?? []).map(withBaseUrl),
  status: v.status,
  assignedDriverId: v.currentDriverId,
  currentDriverName: v.currentDriverName ?? null,
  createdAt: v.createdAt,
  updatedAt: v.updatedAt,
});

class FleetService {
  /** GET /admin/vehicles — all fleet vehicles. */
  public static async list(): Promise<FleetVehicle[]> {
    const vehicles = await Api.get<IApiVehicle[]>("/admin/vehicles");
    return vehicles.map(toFleetVehicle);
  }

  /** GET /admin/vehicles/:id */
  public static async getById(id: string): Promise<FleetVehicle> {
    const vehicle = await Api.get<IApiVehicle>(`/admin/vehicles/${id}`);
    return toFleetVehicle(vehicle);
  }

  /** POST /admin/vehicles — multipart form with optional image files. */
  public static async create(formData: FormData): Promise<FleetVehicle> {
    const vehicle = await Api.post<IApiVehicle>("/admin/vehicles", formData);
    return toFleetVehicle(vehicle);
  }

  /** PATCH /admin/vehicles/:id — multipart form with optional image files. */
  public static async update(
    id: string,
    formData: FormData
  ): Promise<FleetVehicle> {
    const vehicle = await Api.patch<IApiVehicle>(
      `/admin/vehicles/${id}`,
      formData
    );
    return toFleetVehicle(vehicle);
  }

  /** DELETE /admin/vehicles/:id */
  public static async remove(id: string): Promise<void> {
    await Api.delete(`/admin/vehicles/${id}`);
  }
}

export default FleetService;
