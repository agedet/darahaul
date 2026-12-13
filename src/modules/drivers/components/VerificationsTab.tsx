import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/DataTable";
import { useClientPagination } from "@/hooks/useClientPagination";
import DriverService from "@/services/driver";
import type { IDriverVerification } from "@/services/driver/types";
import type { DriverVerificationStatus } from "@/services/auth/types";
import { StatusBadge } from "./verificationShared";

const STATUSES: DriverVerificationStatus[] = [
  "Pending",
  "Approved",
  "Rejected",
];

const VerificationsTab = () => {
  const location = useLocation();
  const basePath = location.pathname.startsWith("/admin")
    ? "/admin/drivers"
    : "/company/drivers";
  const [status, setStatus] = useState<DriverVerificationStatus | "All">("All");

  const listQuery = useQuery({
    queryKey: ["admin", "driver-verifications", status],
    queryFn: () => DriverService.listVerifications(status),
  });

  const {
    pagedData,
    pagination,
    setPage,
    setPageSize,
  } = useClientPagination(listQuery.data ?? []);

  const columns: ColumnDef<IDriverVerification>[] = [
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => {
        const d = row.original;
        return (
          <Link
            to={`${basePath}/verifications/${d.id}`}
            className="text-sm font-medium text-primary hover:underline"
          >
            {[d.firstName, d.lastName].filter(Boolean).join(" ") || "—"}
          </Link>
        );
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => <span className="text-sm">{row.original.email}</span>,
    },
    {
      accessorKey: "phoneNumber",
      header: "Phone",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.phoneNumber}</span>
      ),
    },
    {
      accessorKey: "onboardingSubmittedAt",
      header: "Submitted",
      cell: ({ row }) => (
        <span className="text-sm text-gray-600">
          {row.original.onboardingSubmittedAt
            ? new Date(row.original.onboardingSubmittedAt).toLocaleDateString()
            : "—"}
        </span>
      ),
    },
    {
      accessorKey: "verificationStatus",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge status={row.original.verificationStatus} />
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <Button size="sm" variant="outline" asChild>
            <Link to={`${basePath}/verifications/${row.original.id}`}>
              Review
            </Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2">
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as DriverVerificationStatus | "All")}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        title="Driver Applications"
        columns={columns}
        data={pagedData}
        loading={listQuery.isLoading}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </section>
  );
};

export default VerificationsTab;
