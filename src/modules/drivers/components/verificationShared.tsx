import { Badge } from "@/components/ui/badge";

export const StatusBadge = ({ status }: { status: string }) => {
  if (status === "Approved" || status === "Active" || status === "Confirmed" || status === "FIXED")
    return <Badge className="bg-green-100 text-green-800">{status}</Badge>;
  if (status === "Rejected")
    return <Badge variant="destructive">Rejected</Badge>;
  if (status === "Disputed")
    return <Badge className="bg-amber-100 text-amber-800">Disputed</Badge>;
  if (status === "Reassigned")
    return <Badge className="bg-blue-100 text-blue-800">Reassigned</Badge>;
  return <Badge variant="secondary">{status || "Pending"}</Badge>;
};

export const InfoField = ({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) => (
  <div>
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-sm font-medium text-gray-900">{value || "—"}</p>
  </div>
);
