import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

import { DataTable } from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import { Textarea } from "@/components/ui/textarea";
import { useClientPagination } from "@/hooks/useClientPagination";
import DriverService from "@/services/driver";
import type {
  IRepairReport,
  IWeeklyRefundReport,
} from "@/services/driver/types";
import { StatusBadge } from "./verificationShared";

const fmtDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString() : "—";

type Period = "weekly" | "monthly" | "yearly";

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

const periodStart = (period: Period): Date => {
  const now = new Date();
  if (period === "yearly") return new Date(now.getFullYear(), 0, 1);
  if (period === "monthly") return new Date(now.getFullYear(), now.getMonth(), 1);
  const d = new Date(now);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday of current week
  d.setHours(0, 0, 0, 0);
  return d;
};

const PeriodFilter = ({
  value,
  onChange,
}: {
  value: Period;
  onChange: (value: Period) => void;
}) => (
  <Select value={value} onValueChange={(v) => onChange(v as Period)}>
    <SelectTrigger className="h-9 w-[120px]">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {PERIOD_OPTIONS.map((o) => (
        <SelectItem key={o.value} value={o.value}>
          {o.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

const ReportsTab = () => {
  const queryClient = useQueryClient();
  const [paymentPeriod, setPaymentPeriod] = useState<Period>("weekly");
  const [faultPeriod, setFaultPeriod] = useState<Period>("weekly");
  const [disputing, setDisputing] = useState<IWeeklyRefundReport | null>(null);
  const [disputeReason, setDisputeReason] = useState("");

  const reportsQuery = useQuery({
    queryKey: ["admin", "driver-reports"],
    queryFn: () => DriverService.getDriverReports(),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin", "driver-reports"] });

  const confirmMutation = useMutation({
    mutationFn: (id: string) => DriverService.confirmWeeklyPayment(id),
    onSuccess: () => {
      toast.success("Payment confirmed as received");
      invalidate();
    },
    onError: () => toast.error("Failed to confirm payment"),
  });

  const disputeMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      DriverService.disputeWeeklyPayment(id, reason),
    onSuccess: () => {
      toast.success("Payment marked as disputed");
      setDisputing(null);
      setDisputeReason("");
      invalidate();
    },
    onError: () => toast.error("Failed to dispute payment"),
  });

  const paymentsStart = useMemo(
    () => periodStart(paymentPeriod),
    [paymentPeriod]
  );
  const payments = useMemo(
    () =>
      (reportsQuery.data?.refunds ?? []).filter(
        (r) => new Date(r.weekStartDate) >= paymentsStart
      ),
    [reportsQuery.data, paymentsStart]
  );

  const faultsStart = useMemo(() => periodStart(faultPeriod), [faultPeriod]);
  const faults = useMemo(
    () =>
      (reportsQuery.data?.repairs ?? []).filter(
        (r) => new Date(r.reportedAt) >= faultsStart
      ),
    [reportsQuery.data, faultsStart]
  );

  const paymentColumns: ColumnDef<IWeeklyRefundReport>[] = [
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
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.vehicle?.label ?? "—"}
        </span>
      ),
    },
    {
      id: "week",
      header: "Week",
      cell: ({ row }) => (
        <span className="text-sm text-gray-600">
          {fmtDate(row.original.weekStartDate)} –{" "}
          {fmtDate(row.original.weekEndDate)}
        </span>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="text-sm">
          ₦{Number(row.original.amount).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "submitted",
      header: "Submitted",
      cell: ({ row }) => (
        <span className="text-sm text-gray-600">
          {fmtDate(row.original.submittedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const p = row.original;
        if (p.status !== "Pending" && p.status !== "Disputed") return null;
        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={confirmMutation.isPending}
              onClick={() => confirmMutation.mutate(p.id)}
            >
              Confirm Received
            </Button>
            {p.status === "Pending" && (
              <Button
                size="sm"
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => {
                  setDisputing(p);
                  setDisputeReason("");
                }}
              >
                Dispute
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const repairColumns: ColumnDef<IRepairReport>[] = [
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
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.vehicle?.label ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "issueCategory",
      header: "Category",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.issueCategory}</span>
      ),
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <span className="text-sm text-gray-600 line-clamp-2 max-w-xs">
          {row.original.description}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "reported",
      header: "Reported",
      cell: ({ row }) => (
        <span className="text-sm text-gray-600">
          {fmtDate(row.original.reportedAt)}
        </span>
      ),
    },
  ];

  const {
    pagedData: pagedPayments,
    pagination: paymentsPagination,
    setPage: setPaymentsPage,
    setPageSize: setPaymentsPageSize,
  } = useClientPagination(payments);
  const {
    pagedData: pagedFaults,
    pagination: faultsPagination,
    setPage: setFaultsPage,
    setPageSize: setFaultsPageSize,
  } = useClientPagination(faults);

  return (
    <section className="space-y-6">
      <DataTable
        title="Weekly Payments"
        columns={paymentColumns}
        data={pagedPayments}
        loading={reportsQuery.isLoading}
        pagination={paymentsPagination}
        onPageChange={setPaymentsPage}
        onPageSizeChange={setPaymentsPageSize}
        toolbar={<PeriodFilter value={paymentPeriod} onChange={setPaymentPeriod} />}
      />
      <DataTable
        title="Fault Reports"
        columns={repairColumns}
        data={pagedFaults}
        loading={reportsQuery.isLoading}
        pagination={faultsPagination}
        onPageChange={setFaultsPage}
        onPageSizeChange={setFaultsPageSize}
        toolbar={<PeriodFilter value={faultPeriod} onChange={setFaultPeriod} />}
      />

      <Dialog
        open={!!disputing}
        onOpenChange={(open) => {
          if (!open) {
            setDisputing(null);
            setDisputeReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dispute Weekly Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              {disputing?.driverName || "This driver"} — ₦
              {Number(disputing?.amount ?? 0).toLocaleString()} for week of{" "}
              {fmtDate(disputing?.weekStartDate)}
            </p>
            <Label htmlFor="dispute-reason">Reason (optional)</Label>
            <Textarea
              id="dispute-reason"
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="Why is this payment disputed?"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDisputing(null)}
              disabled={disputeMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={disputeMutation.isPending}
              onClick={() =>
                disputing &&
                disputeMutation.mutate({
                  id: disputing.id,
                  reason: disputeReason.trim() || undefined,
                })
              }
            >
              {disputeMutation.isPending ? "Disputing…" : "Confirm Dispute"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default ReportsTab;
