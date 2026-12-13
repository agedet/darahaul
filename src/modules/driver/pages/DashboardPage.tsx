import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  Car,
  CalendarClock,
  Loader2,
  PlusCircle,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import DriverService from "@/services/driver";
import type { IWeeklyRefund } from "@/services/driver/types";
import { useUserAuth } from "@/modules/authentication/providers/context/useAuthContext";

const ISSUE_CATEGORIES = [
  "ENGINE",
  "BRAKES",
  "TIRES",
  "ELECTRICAL",
  "BODY",
  "TRANSMISSION",
  "SUSPENSION",
  "OTHER",
];

const statusBadge = (status: string) => {
  const s = status?.toUpperCase();
  if (s === "CONFIRMED" || s === "APPROVED" || s === "FIXED")
    return <Badge className="bg-green-100 text-green-800">{status}</Badge>;
  if (s === "REJECTED")
    return <Badge variant="destructive">{status}</Badge>;
  return <Badge variant="secondary">{status}</Badge>;
};

const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString() : "—";

const formatMoney = (value: number | string) =>
  `₦${Number(value).toLocaleString()}`;

const mondayOfCurrentWeek = () => {
  const d = new Date();
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  return d.toISOString().slice(0, 10);
};

const DriverDashboard = () => {
  const { user } = useUserAuth();
  const queryClient = useQueryClient();

  const [refundOpen, setRefundOpen] = useState(false);
  const [refundForm, setRefundForm] = useState({
    amount: "",
    week_start_date: mondayOfCurrentWeek(),
    notes: "",
  });

  const [faultOpen, setFaultOpen] = useState(false);
  const [faultForm, setFaultForm] = useState({
    issue_category: "",
    description: "",
  });
  const [faultPhotos, setFaultPhotos] = useState<File[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const photoInputRef = useRef<HTMLInputElement>(null);

  const dashboardQuery = useQuery({
    queryKey: ["driver", "dashboard"],
    queryFn: () => DriverService.getDashboard(),
  });
  const refundsQuery = useQuery({
    queryKey: ["driver", "refunds"],
    queryFn: () => DriverService.listRefunds(),
  });

  const vehicle = dashboardQuery.data?.vehicle;
  const assignment = dashboardQuery.data?.assignment;

  const refundMutation = useMutation({
    mutationFn: () =>
      DriverService.createRefund({
        amount: Number(refundForm.amount),
        week_start_date: refundForm.week_start_date || undefined,
        notes: refundForm.notes || undefined,
      }),
    onSuccess: () => {
      toast.success("Weekly refund submitted");
      setRefundOpen(false);
      setRefundForm({
        amount: "",
        week_start_date: mondayOfCurrentWeek(),
        notes: "",
      });
      void queryClient.invalidateQueries({ queryKey: ["driver", "refunds"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to submit refund"),
  });

  const faultMutation = useMutation({
    mutationFn: (formData: FormData) => DriverService.reportFault(formData),
    onSuccess: () => {
      toast.success("Fault report submitted");
      setFaultOpen(false);
      setFaultForm({ issue_category: "", description: "" });
      setFaultPhotos([]);
      setNewCategory("");
      void queryClient.invalidateQueries({ queryKey: ["driver", "repairs"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to report fault"),
  });

  const submitFault = () => {
    const custom = newCategory.trim();
    const isOther = faultForm.issue_category === "OTHER";
    const data = new FormData();
    data.append(
      "issue_category",
      isOther
        ? custom.toUpperCase().replace(/\s+/g, "_")
        : faultForm.issue_category,
    );
    data.append("description", faultForm.description);
    faultPhotos.forEach((f) => data.append("photos", f));
    faultMutation.mutate(data);
  };

  const refunds = useMemo(
    () => refundsQuery.data ?? [],
    [refundsQuery.data],
  );

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-gray-950">Dashboard</h1>
          <p className="text-sm text-gray-600">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setRefundOpen(true)}>
            <PlusCircle className="w-4 h-4 mr-2" /> Make Weekly Refund
          </Button>
          <Button variant="outline" onClick={() => setFaultOpen(true)}>
            <AlertTriangle className="w-4 h-4 mr-2" /> Report Fault
          </Button>
        </div>
      </div>

      {/* Assigned vehicle */}
      <div className="rounded-xl border bg-white p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Car className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Assigned Vehicle
            </h2>
            <p className="text-xs text-gray-500">
              Your currently assigned vehicle
            </p>
          </div>
        </div>

        {dashboardQuery.isLoading ? (
          <div className="flex items-center gap-2 text-sm text-gray-500 py-6">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading vehicle…
          </div>
        ) : vehicle ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-gray-500">Plate Number</p>
              <p className="text-sm font-semibold text-gray-900">
                {vehicle.plateNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Vehicle</p>
              <p className="text-sm font-semibold text-gray-900">
                {vehicle.make} {vehicle.model}
                {vehicle.year ? ` (${vehicle.year})` : ""}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Color</p>
              <p className="text-sm font-semibold text-gray-900">
                {vehicle.color || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <div className="mt-0.5">{statusBadge(vehicle.status)}</div>
            </div>
            <div>
              <p className="text-xs text-gray-500">Mileage</p>
              <p className="text-sm font-semibold text-gray-900">
                {vehicle.currentMileage.toLocaleString()} km
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Weekly Payment</p>
              <p className="text-sm font-semibold text-gray-900">
                {assignment?.weeklyPayment != null
                  ? formatMoney(assignment.weeklyPayment)
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Assignment Start</p>
              <p className="text-sm font-semibold text-gray-900">
                {formatDate(assignment?.startDate)}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-500 py-4">
            No vehicle is currently assigned to you.
          </p>
        )}
      </div>

      {/* Refunds table */}
      <div className="rounded-xl border bg-white">
        <div className="flex items-center gap-3 p-6 pb-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <CalendarClock className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Weekly Refunds
            </h2>
            <p className="text-xs text-gray-500">
              History of refunds you have submitted
            </p>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Week</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {refundsQuery.isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto text-gray-400" />
                </TableCell>
              </TableRow>
            ) : refunds.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-sm text-gray-500"
                >
                  No refunds submitted yet.
                </TableCell>
              </TableRow>
            ) : (
              refunds.map((r: IWeeklyRefund) => (
                <TableRow key={r.id}>
                  <TableCell className="text-sm">
                    {formatDate(r.weekStartDate)} – {formatDate(r.weekEndDate)}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {formatMoney(r.amount)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {r.vehicle
                      ? `${r.vehicle.plateNumber} (${r.vehicle.make} ${r.vehicle.model})`
                      : "—"}
                  </TableCell>
                  <TableCell>{statusBadge(r.status)}</TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {formatDate(r.submittedAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Weekly refund dialog */}
      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make Weekly Refund</DialogTitle>
            <DialogDescription>
              Submit the refund collected for the selected week.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="refund-amount">Amount (₦)</Label>
              <Input
                id="refund-amount"
                type="number"
                min={0}
                step="0.01"
                value={refundForm.amount}
                onChange={(e) =>
                  setRefundForm((f) => ({ ...f, amount: e.target.value }))
                }
                placeholder="e.g. 50000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="refund-week">Week starting</Label>
              <Input
                id="refund-week"
                type="date"
                value={refundForm.week_start_date}
                onChange={(e) =>
                  setRefundForm((f) => ({
                    ...f,
                    week_start_date: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="refund-notes">Notes (optional)</Label>
              <Textarea
                id="refund-notes"
                value={refundForm.notes}
                onChange={(e) =>
                  setRefundForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Any additional details"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={
                !refundForm.amount || Number(refundForm.amount) < 0 || refundMutation.isPending
              }
              onClick={() => refundMutation.mutate()}
            >
              {refundMutation.isPending ? "Submitting…" : "Submit Refund"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fault report dialog */}
      <Dialog open={faultOpen} onOpenChange={setFaultOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Vehicle Fault</DialogTitle>
            <DialogDescription>
              Report an issue with your assigned vehicle. Our team will be
              notified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Issue Category</Label>
              <Select
                value={faultForm.issue_category}
                onValueChange={(v) => {
                  setFaultForm((f) => ({ ...f, issue_category: v }));
                  if (v !== "OTHER") setNewCategory("");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {ISSUE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c.charAt(0) + c.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {faultForm.issue_category === "OTHER" && (
              <div className="space-y-2">
                <Label htmlFor="fault-new-category">
                  New category
                </Label>
                <Input
                  id="fault-new-category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. Air conditioning"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="fault-desc">Description</Label>
              <Textarea
                id="fault-desc"
                value={faultForm.description}
                onChange={(e) =>
                  setFaultForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Describe the fault in detail"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fault-photos">Photos (optional, max 5)</Label>
              <input
                ref={photoInputRef}
                id="fault-photos"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  setFaultPhotos(
                    Array.from(e.target.files || []).slice(0, 5),
                  );
                  e.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => photoInputRef.current?.click()}
              >
                <Upload className="w-4 h-4 mr-2" /> Choose Files
              </Button>
              {faultPhotos.length > 0 && (
                <p className="text-xs text-gray-500">
                  {faultPhotos.length} file(s) selected
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFaultOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={
                (faultForm.issue_category === "OTHER"
                  ? !newCategory.trim()
                  : !faultForm.issue_category) ||
                !faultForm.description.trim() ||
                faultMutation.isPending
              }
              onClick={submitFault}
            >
              {faultMutation.isPending ? "Submitting…" : "Submit Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default DriverDashboard;
