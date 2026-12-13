import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DriverService from "@/services/driver";

interface AssignVehicleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optionally preselect a driver (e.g. reassign from a table row). */
  defaultDriverId?: string;
}

/**
 * Form body — mounted only while the dialog is open, so its state
 * (selected driver/vehicle) resets on every open.
 */
const AssignVehicleForm = ({
  defaultDriverId,
  onClose,
}: {
  defaultDriverId?: string;
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const [driverId, setDriverId] = useState(defaultDriverId ?? "");
  const [vehicleId, setVehicleId] = useState("");

  const driversQuery = useQuery({
    queryKey: ["admin", "drivers", "Approved"],
    queryFn: () => DriverService.listVerifications("Approved"),
  });

  const vehiclesQuery = useQuery({
    queryKey: ["admin", "vehicles"],
    queryFn: () => DriverService.listVehicles(),
  });

  const assignMutation = useMutation({
    mutationFn: () =>
      DriverService.assignVehicle(driverId, { vehicle_id: vehicleId }),
    onSuccess: () => {
      toast.success("Vehicle assigned successfully");
      onClose();
      void queryClient.invalidateQueries({
        queryKey: ["admin", "vehicle-assignments"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "driver-verifications"],
      });
      void queryClient.invalidateQueries({ queryKey: ["admin", "vehicles"] });
      void queryClient.invalidateQueries({ queryKey: ["fleet", "vehicles"] });
    },
    onError: (err: Error) =>
      toast.error(err.message || "Failed to assign vehicle"),
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle>Assign Vehicle</DialogTitle>
        <DialogDescription>
          Select a driver and a vehicle. If the vehicle is currently assigned
          to another driver it will be reassigned.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2">
        <div className="space-y-2">
          <Label>Driver</Label>
          <Select value={driverId} onValueChange={setDriverId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a driver" />
            </SelectTrigger>
            <SelectContent>
              {(driversQuery.data ?? []).map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {[d.firstName, d.lastName].filter(Boolean).join(" ") ||
                    d.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {driversQuery.isLoading && (
            <p className="text-xs text-muted-foreground">Loading drivers…</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>Vehicle</Label>
          <Select value={vehicleId} onValueChange={setVehicleId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a vehicle" />
            </SelectTrigger>
            <SelectContent>
              {(vehiclesQuery.data ?? []).map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.plateNumber} — {v.make} {v.model}
                  {v.year ? ` (${v.year})` : ""}
                  {v.currentDriverName
                    ? ` · assigned: ${v.currentDriverName}`
                    : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {vehiclesQuery.isLoading && (
            <p className="text-xs text-muted-foreground">Loading vehicles…</p>
          )}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={!driverId || !vehicleId || assignMutation.isPending}
          onClick={() => assignMutation.mutate()}
        >
          {assignMutation.isPending ? "Assigning…" : "Assign Vehicle"}
        </Button>
      </DialogFooter>
    </>
  );
};

/**
 * Shared "Assign Vehicle" dialog — picks an approved driver and a vehicle,
 * then calls POST /admin/drivers/:driverId/assign-vehicle. Reassigning a
 * vehicle that belongs to another driver ends their assignment server-side.
 */
export const AssignVehicleDialog = ({
  open,
  onOpenChange,
  defaultDriverId,
}: AssignVehicleDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md">
      <AssignVehicleForm
        defaultDriverId={defaultDriverId}
        onClose={() => onOpenChange(false)}
      />
    </DialogContent>
  </Dialog>
);

export default AssignVehicleDialog;
