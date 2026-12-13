import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { AssignVehicleDialog } from "@/components/common/AssignVehicleDialog";
import { useClientPagination } from "@/hooks/useClientPagination";
import { usePermissions } from "@/hooks/usePermissions";
import DriverService from "@/services/driver";
import type { IVehicleAssignmentRecord } from "@/services/driver/types";

const assignmentStatusBadge = (status: string) => {
  if (status === "Active")
    return <Badge className="bg-green-100 text-green-800">Active</Badge>;
  if (status === "Reassigned")
    return <Badge className="bg-blue-100 text-blue-800">Reassigned</Badge>;
  return <Badge variant="secondary">{status || "Ended"}</Badge>;
};

const columns: ColumnDef<IVehicleAssignmentRecord>[] = [
  {
    id: "driver",
    header: "Driver",
    cell: ({ row }) => (
      <span className="text-sm font-medium">
        {row.original.driverName || "—"}
      </span>
    ),
  },
  {
    id: "vehicle",
    header: "Vehicle",
    cell: ({ row }) => {
      const v = row.original.vehicle;
      return (
        <span className="text-sm">
          {v ? `${v.plateNumber} — ${v.make} ${v.model}` : "—"}
        </span>
      );
    },
  },
  {
    accessorKey: "weeklyPayment",
    header: "Weekly Payment",
    cell: ({ row }) => (
      <span className="text-sm">
        {row.original.weeklyPayment != null
          ? `₦${Number(row.original.weeklyPayment).toLocaleString()}`
          : "—"}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => assignmentStatusBadge(row.original.status),
  },
  {
    id: "assignedBy",
    header: "Assigned By",
    cell: ({ row }) => (
      <span className="text-sm">{row.original.assignedByName || "—"}</span>
    ),
  },
  {
    id: "assignedAt",
    header: "Date Assigned",
    cell: ({ row }) => (
      <span className="text-sm text-gray-600">
        {row.original.assignedAt
          ? new Date(row.original.assignedAt).toLocaleDateString()
          : row.original.startDate
            ? new Date(row.original.startDate).toLocaleDateString()
            : "—"}
      </span>
    ),
  },
];

const AssignmentsTab = () => {
  const { canAddEditVehicles: canAssignVehicle } = usePermissions();
  const [assignOpen, setAssignOpen] = useState(false);

  const assignmentsQuery = useQuery({
    queryKey: ["admin", "vehicle-assignments"],
    queryFn: () => DriverService.listVehicleAssignments(),
  });

  const {
    pagedData,
    pagination,
    setPage,
    setPageSize,
  } = useClientPagination(assignmentsQuery.data ?? []);

  return (
    <section className="space-y-6">
      <DataTable
        title="Vehicle Assignments"
        columns={columns}
        data={pagedData}
        loading={assignmentsQuery.isLoading}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        toolbar={
          canAssignVehicle ? (
            <Button variant="outline" onClick={() => setAssignOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Assign Vehicle
            </Button>
          ) : undefined
        }
      />

      <AssignVehicleDialog open={assignOpen} onOpenChange={setAssignOpen} />
    </section>
  );
};

export default AssignmentsTab;
