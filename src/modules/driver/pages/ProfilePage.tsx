import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import DriverService from "@/services/driver";
import type {
  IDriverContact,
  IDriverDocument,
} from "@/services/driver/types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const resolveFileUrl = (url?: string | null) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${API_BASE}${url}`;
};

const Field = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div>
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-sm font-medium text-gray-900">{value || "—"}</p>
  </div>
);

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-xl border bg-white p-6 space-y-4">
    <h2 className="text-base font-semibold text-gray-900 border-b pb-3">
      {title}
    </h2>
    {children}
  </div>
);

const documentTypeLabel: Record<string, string> = {
  National_Id: "National ID",
  Passport: "Passport",
  Drivers_License: "Driver's License",
};

const contactTypeLabel: Record<string, string> = {
  Referee: "Referee",
  Guarantor: "Guarantor",
};

const ProfilePage = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["driver", "profile"],
    queryFn: () => DriverService.getProfile(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border bg-white p-6 text-sm text-red-600">
        Failed to load your profile. Please try again later.
      </div>
    );
  }

  const passportUrl = resolveFileUrl(data.passportPhotoUrl);
  const contactsByType = (type: string) =>
    data.contacts.filter((c) => c.type === type);

  return (
    <section className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-gray-950">My Profile</h1>
          <p className="text-sm text-gray-600">
            Details captured during your onboarding application.
          </p>
        </div>
        <Badge
          variant={
            data.verificationStatus === "Approved"
              ? "default"
              : data.verificationStatus === "Rejected"
                ? "destructive"
                : "secondary"
          }
        >
          {data.verificationStatus}
        </Badge>
      </div>

      {data.rejectionReason && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span className="font-semibold">Verification note: </span>
          {data.rejectionReason}
        </div>
      )}

      <Section title="Personal Details">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <Field label="First Name" value={data.firstName} />
          <Field label="Last Name" value={data.lastName} />
          <Field label="Middle Name" value={data.middleName} />
          <Field label="Email" value={data.email} />
          <Field label="Phone Number" value={data.phoneNumber} />
          <Field label="Age" value={data.age} />
          <Field label="Gender" value={data.gender} />
          <Field label="Height" value={data.height} />
          <Field label="Blood Group" value={data.bloodGroup} />
          <Field
            label="Date of Birth"
            value={
              data.dateOfBirth
                ? new Date(data.dateOfBirth).toLocaleDateString()
                : null
            }
          />
          <Field
            label="Submitted"
            value={
              data.onboardingSubmittedAt
                ? new Date(data.onboardingSubmittedAt).toLocaleDateString()
                : null
            }
          />
        </div>
      </Section>

      <Section title="Passport Photo">
        {passportUrl ? (
          <a href={passportUrl} target="_blank" rel="noreferrer">
            <img
              src={passportUrl}
              alt="Passport photo"
              className="w-40 h-40 object-cover rounded-lg border"
            />
          </a>
        ) : (
          <p className="text-sm text-gray-500">No photo on file.</p>
        )}
      </Section>

      <Section title="Work History / Identity">
        {data.documents.length === 0 ? (
          <p className="text-sm text-gray-500">No identity document on file.</p>
        ) : (
          data.documents.map((doc: IDriverDocument) => {
            const url = resolveFileUrl(doc.fileUrl);
            return (
              <div
                key={doc.id}
                className="flex items-start gap-4 p-4 border rounded-lg"
              >
                {url && doc.fileUrl.match(/\.(png|jpe?g|webp|gif)$/i) ? (
                  <a href={url} target="_blank" rel="noreferrer">
                    <img
                      src={url}
                      alt={documentTypeLabel[doc.type] || doc.type}
                      className="w-24 h-24 object-cover rounded-md border"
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
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 flex-1">
                  <Field
                    label="Document Type"
                    value={documentTypeLabel[doc.type] || doc.type}
                  />
                  <Field label="Document Number" value={doc.documentNumber} />
                  <Field label="Issuing Country" value={doc.issuingCountry} />
                  <Field label="Status" value={doc.status} />
                </div>
              </div>
            );
          })
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
          <Field label="Driver's License Number" value={data.licenseNumber} />
          <Field label="Address" value={data.address} />
          <Field
            label="Emergency Contact"
            value={
              data.emergencyContactName
                ? `${data.emergencyContactName}${data.emergencyPhone ? ` — ${data.emergencyPhone}` : ""}`
                : data.emergencyPhone
            }
          />
        </div>
      </Section>

      <Section title="Referee & Guarantor">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(["Referee", "Guarantor"] as const).map((type) => {
            const contact = contactsByType(type)[0] as
              | IDriverContact
              | undefined;
            return (
              <div key={type} className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-800">
                  {contactTypeLabel[type]}
                </h3>
                {contact ? (
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Name" value={contact.fullName} />
                    <Field label="Phone" value={contact.phoneNumber} />
                    <Field
                      label="Relationship"
                      value={contact.relationship}
                    />
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Not provided.</p>
                )}
              </div>
            );
          })}
        </div>
      </Section>
    </section>
  );
};

export default ProfilePage;
