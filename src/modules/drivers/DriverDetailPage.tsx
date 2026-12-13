import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Loader2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import DriverService from "@/services/driver";
import { InfoField, StatusBadge } from "./components/verificationShared";
import { resolveFileUrl } from "./components/verificationUtils";

const DriverDetailPage = () => {
  const { driverId } = useParams<{ driverId: string }>();
  const location = useLocation();
  const queryClient = useQueryClient();
  const basePath = location.pathname.startsWith("/admin")
    ? "/admin/drivers"
    : "/company/drivers";

  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const detailQuery = useQuery({
    queryKey: ["admin", "driver-verification", driverId],
    queryFn: () => DriverService.getVerification(driverId!),
    enabled: !!driverId,
  });

  const reviewMutation = useMutation({
    mutationFn: (payload: { action: "APPROVE" | "REJECT"; reason?: string }) =>
      DriverService.reviewDriver(driverId!, payload),
    onSuccess: (_data, payload) => {
      toast.success(
        payload.action === "APPROVE"
          ? "Driver verified — welcome email sent"
          : "Driver application rejected",
      );
      setRejectMode(false);
      setRejectReason("");
      void queryClient.invalidateQueries({
        queryKey: ["admin", "driver-verifications"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "driver-verification", driverId],
      });
    },
    onError: (err: Error) => toast.error(err.message || "Review failed"),
  });

  const detail = detailQuery.data;
  const driverName = detail
    ? [detail.firstName, detail.lastName].filter(Boolean).join(" ")
    : "";
  const canReview =
    detail?.verificationStatus === "Pending" || rejectMode;

  if (detailQuery.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-gray-600">Driver not found</p>
        <Button variant="outline" asChild>
          <Link to={basePath}>Back to Drivers</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to={`${basePath}/verifications`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-gray-950">
              {driverName || detail.email}
            </h1>
            <StatusBadge status={detail.verificationStatus} />
          </div>
          <p className="text-sm text-gray-600">{detail.email}</p>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <InfoField label="Email" value={detail.email} />
              <InfoField label="Phone" value={detail.phoneNumber} />
              <InfoField label="Age" value={detail.age} />
              <InfoField label="Gender" value={detail.gender} />
              <InfoField label="Height" value={detail.height} />
              <InfoField label="Blood Group" value={detail.bloodGroup} />
              <InfoField label="Middle Name" value={detail.middleName} />
              <InfoField label="License No." value={detail.licenseNumber} />
              <InfoField label="Address" value={detail.address} />
            </div>

            {detail.passportPhotoUrl && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">
                  PASSPORT PHOTO
                </p>
                <a
                  href={resolveFileUrl(detail.passportPhotoUrl)!}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={resolveFileUrl(detail.passportPhotoUrl)!}
                    alt="Passport"
                    className="w-40 h-40 object-cover rounded-lg border"
                  />
                </a>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">
                IDENTITY DOCUMENTS
              </p>
              <div className="space-y-3">
                {detail.documents.map((doc) => {
                  const url = resolveFileUrl(doc.fileUrl);
                  const isImage = url?.match(/\.(png|jpe?g|webp|gif)$/i);
                  return (
                    <div
                      key={doc.id}
                      className="flex items-start gap-4 p-3 border rounded-lg"
                    >
                      {isImage ? (
                        <a href={url!} target="_blank" rel="noreferrer">
                          <img
                            src={url!}
                            alt={doc.type}
                            className="w-28 h-28 object-cover rounded-md border"
                          />
                        </a>
                      ) : url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-primary underline"
                        >
                          View document
                        </a>
                      ) : null}
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 flex-1">
                        <InfoField label="Type" value={doc.type} />
                        <InfoField label="Number" value={doc.documentNumber} />
                        <InfoField
                          label="Issuing Country"
                          value={doc.issuingCountry}
                        />
                        <InfoField label="Status" value={doc.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {detail.contacts.map((c) => (
                <div key={c.id} className="p-3 border rounded-lg space-y-2">
                  <p className="text-xs font-semibold text-gray-500">
                    {c.type}
                  </p>
                  <InfoField label="Name" value={c.fullName} />
                  <InfoField label="Phone" value={c.phoneNumber} />
                  <InfoField label="Relationship" value={c.relationship} />
                </div>
              ))}
            </div>

            {detail.verificationStatus === "Rejected" &&
              detail.rejectionReason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  Rejection reason: {detail.rejectionReason}
                </div>
              )}

            {rejectMode && (
              <div className="space-y-2">
                <Label htmlFor="reject-reason">Rejection reason</Label>
                <Textarea
                  id="reject-reason"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Explain why the application is rejected"
                />
              </div>
            )}

            {canReview && (
              <div className="flex justify-end gap-2 pt-2 border-t">
                {!rejectMode ? (
                  <>
                    <Button
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => setRejectMode(true)}
                    >
                      <XCircle className="w-4 h-4 mr-2" /> Reject
                    </Button>
                    <Button
                      disabled={reviewMutation.isPending}
                      onClick={() =>
                        reviewMutation.mutate({ action: "APPROVE" })
                      }
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      {reviewMutation.isPending
                        ? "Approving…"
                        : "Approve & Welcome"}
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="destructive"
                    disabled={
                      reviewMutation.isPending || !rejectReason.trim()
                    }
                    onClick={() =>
                      reviewMutation.mutate({
                        action: "REJECT",
                        reason: rejectReason.trim(),
                      })
                    }
                  >
                    {reviewMutation.isPending
                      ? "Rejecting…"
                      : "Confirm Rejection"}
                  </Button>
                )}
              </div>
            )}
          </div>
    </div>
  );
};

export default DriverDetailPage;
