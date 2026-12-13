import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight, Upload, X } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import { CustomPhoneInput } from "@/components/auth/CustomPhoneInput";
import DriverService from "@/services/driver";
import { useUserAuth } from "@/modules/authentication/providers/context/useAuthContext";
import { getDashboardByRole } from "@/utils/routeConfig";
import { cn } from "@/lib/utils";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENDERS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
];
const DOCUMENT_TYPES = [
  { value: "National_Id", label: "National ID" },
  { value: "Passport", label: "Passport" },
  { value: "Drivers_License", label: "Driver's License" },
];

const STEPS = [
  { title: "Personal Details", subtitle: "Tell us about yourself" },
  { title: "Identity Verification", subtitle: "Upload your identity document" },
  { title: "Referee & Guarantor", subtitle: "Someone who can vouch for you" },
];

interface WizardState {
  first_name: string;
  last_name: string;
  middle_name: string;
  email: string;
  phone_number: string;
  age: string;
  gender: string;
  height: string;
  blood_group: string;
  date_of_birth: string;
  address: string;
  emergency_phone: string;
  emergency_contact_name: string;
  license_number: string;
  document_type: string;
  document_number: string;
  issuing_country: string;
  referee_name: string;
  referee_phone: string;
  referee_relationship: string;
  guarantor_name: string;
  guarantor_phone: string;
  guarantor_relationship: string;
}

const emptyState: WizardState = {
  first_name: "",
  last_name: "",
  middle_name: "",
  email: "",
  phone_number: "",
  age: "",
  gender: "",
  height: "",
  blood_group: "",
  date_of_birth: "",
  address: "",
  emergency_phone: "",
  emergency_contact_name: "",
  license_number: "",
  document_type: "National_Id",
  document_number: "",
  issuing_country: "",
  referee_name: "",
  referee_phone: "",
  referee_relationship: "",
  guarantor_name: "",
  guarantor_phone: "",
  guarantor_relationship: "",
};

const fieldClass =
  "w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors text-sm";

function Field({
  label,
  required = true,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-700">
        {label}
        {required ? (
          <span className="text-red-500 ml-1">*</span>
        ) : (
          <span className="text-gray-500 ml-1 text-xs font-normal">
            (Optional)
          </span>
        )}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function FilePicker({
  label,
  hint,
  accept,
  file,
  onChange,
}: {
  label: string;
  hint?: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrl = useMemo(
    () =>
      file && file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
    [file],
  );

  return (
    <Field label={label} hint={hint}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />
      {file ? (
        <div className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg">
          {previewUrl && (
            <img
              src={previewUrl}
              alt={label}
              className="w-12 h-12 object-cover rounded-md"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {file.name}
            </p>
            <p className="text-xs text-gray-500">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
            aria-label="Remove file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full flex flex-col items-center justify-center gap-2 px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors text-sm text-gray-600"
        >
          <Upload className="w-6 h-6 text-gray-400" />
          <span>
            Click to upload <span className="text-gray-400">(max 10MB)</span>
          </span>
        </button>
      )}
    </Field>
  );
}

export default function DriverOnboardingWizard() {
  const { user, role } = useUserAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<WizardState>(() => ({
    ...emptyState,
    first_name: user?.firstName || "",
    last_name: user?.lastName || "",
    email: user?.email || "",
    phone_number: user?.phoneNumber || "",
  }));
  const [passportPhoto, setPassportPhoto] = useState<File | null>(null);
  const [identityDocument, setIdentityDocument] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (key: keyof WizardState) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const stepValid = useMemo(() => {
    if (step === 0) {
      return (
        form.first_name.trim().length > 0 &&
        form.last_name.trim().length > 0 &&
        form.phone_number.replace(/\D/g, "").length >= 10 &&
        Number(form.age) >= 18 &&
        !!form.gender &&
        form.height.trim().length > 0 &&
        !!form.blood_group &&
        !!passportPhoto
      );
    }
    if (step === 1) {
      return (
        !!form.document_type &&
        form.document_number.trim().length > 0 &&
        form.issuing_country.trim().length > 0 &&
        !!identityDocument
      );
    }
    return (
      form.referee_name.trim().length > 0 &&
      form.referee_phone.replace(/\D/g, "").length >= 10 &&
      form.guarantor_name.trim().length > 0 &&
      form.guarantor_phone.replace(/\D/g, "").length >= 10
    );
  }, [step, form, passportPhoto, identityDocument]);

  const handleSubmit = async () => {
    setError("");
    setIsSubmitting(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== "") data.append(key, value);
      });
      if (passportPhoto) data.append("passportPhoto", passportPhoto);
      if (identityDocument) data.append("identityDocument", identityDocument);

      await DriverService.submitOnboarding(data);
      await queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit onboarding",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AuthLayout
        title="Application Received"
        subtitle="Your driver onboarding is under review"
        maxWidth="md"
      >
        <div className="text-center space-y-6 py-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">
              Verification in progress
            </h3>
            <p className="text-sm text-gray-600">
              Thank you{form.first_name ? `, ${form.first_name}` : ""}. We have
              received your onboarding application and an email has been sent
              to acknowledge receipt. Our team is now verifying your documents
              — you will get access to your dashboard once approved.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(getDashboardByRole(role), { replace: true })}
            className="w-full px-4 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all"
          >
            Go to dashboard
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Driver Onboarding"
      subtitle={`${STEPS[step].title} — ${STEPS[step].subtitle}`}
      maxWidth="lg"
    >
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.title} className="flex items-center gap-2 flex-1">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0",
                i < step
                  ? "bg-green-500 text-white"
                  : i === step
                    ? "bg-primary text-primary-foreground"
                    : "bg-gray-200 text-gray-500",
              )}
            >
              {i < step ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span
              className={cn(
                "text-xs font-medium hidden sm:block",
                i === step ? "text-gray-900" : "text-gray-400",
              )}
            >
              {s.title}
            </span>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-0.5 flex-1 rounded",
                  i < step ? "bg-green-500" : "bg-gray-200",
                )}
              />
            )}
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {step === 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="First Name">
                <input
                  className={fieldClass}
                  value={form.first_name}
                  onChange={(e) => set("first_name")(e.target.value)}
                  placeholder="First name"
                />
              </Field>
              <Field label="Last Name">
                <input
                  className={fieldClass}
                  value={form.last_name}
                  onChange={(e) => set("last_name")(e.target.value)}
                  placeholder="Last name"
                />
              </Field>
              <Field label="Middle Name" required={false}>
                <input
                  className={fieldClass}
                  value={form.middle_name}
                  onChange={(e) => set("middle_name")(e.target.value)}
                  placeholder="Middle name"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Email">
                <input
                  type="email"
                  className={fieldClass}
                  value={form.email}
                  onChange={(e) => set("email")(e.target.value)}
                  placeholder="you@example.com"
                />
              </Field>
              <Field label="Phone Number">
                <CustomPhoneInput
                  value={form.phone_number}
                  onChange={(value) => set("phone_number")(value || "")}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Field label="Age">
                <input
                  type="number"
                  min={18}
                  className={fieldClass}
                  value={form.age}
                  onChange={(e) => set("age")(e.target.value)}
                  placeholder="30"
                />
              </Field>
              <Field label="Gender">
                <select
                  className={fieldClass}
                  value={form.gender}
                  onChange={(e) => set("gender")(e.target.value)}
                >
                  <option value="">Select</option>
                  {GENDERS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Height">
                <input
                  className={fieldClass}
                  value={form.height}
                  onChange={(e) => set("height")(e.target.value)}
                  placeholder="e.g. 5ft 9in / 175cm"
                />
              </Field>
              <Field label="Blood Group">
                <select
                  className={fieldClass}
                  value={form.blood_group}
                  onChange={(e) => set("blood_group")(e.target.value)}
                >
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Date of Birth" required={false}>
                <input
                  type="date"
                  className={fieldClass}
                  value={form.date_of_birth}
                  onChange={(e) => set("date_of_birth")(e.target.value)}
                />
              </Field>
              <Field label="Residential Address" required={false}>
                <input
                  className={fieldClass}
                  value={form.address}
                  onChange={(e) => set("address")(e.target.value)}
                  placeholder="123 Main Street, City"
                />
              </Field>
            </div>

            <FilePicker
              label="Passport Photo"
              hint="A clear photo showing your face and shoulders"
              accept="image/*"
              file={passportPhoto}
              onChange={setPassportPhoto}
            />
          </>
        )}

        {step === 1 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Identity Card Type">
                <select
                  className={fieldClass}
                  value={form.document_type}
                  onChange={(e) => set("document_type")(e.target.value)}
                >
                  {DOCUMENT_TYPES.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Identity Card Number">
                <input
                  className={fieldClass}
                  value={form.document_number}
                  onChange={(e) => set("document_number")(e.target.value)}
                  placeholder="Document / license number"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Issuing Country / Nation">
                <input
                  className={fieldClass}
                  value={form.issuing_country}
                  onChange={(e) => set("issuing_country")(e.target.value)}
                  placeholder="e.g. Nigeria"
                />
              </Field>
              <Field label="Driver's License Number" required={false}>
                <input
                  className={fieldClass}
                  value={form.license_number}
                  onChange={(e) => set("license_number")(e.target.value)}
                  placeholder="DLS123456"
                />
              </Field>
            </div>

            <FilePicker
              label="Upload Identity Card"
              hint="Clear photo/scan of the front of your identity document"
              accept="image/*,.pdf"
              file={identityDocument}
              onChange={setIdentityDocument}
            />
          </>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-900 mb-1">
                Referee
              </h4>
              <p className="text-xs text-gray-500 mb-4">
                Someone who knows you and can confirm your details.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Full Name">
                  <input
                    className={fieldClass}
                    value={form.referee_name}
                    onChange={(e) => set("referee_name")(e.target.value)}
                    placeholder="Referee name"
                  />
                </Field>
                <Field label="Phone Number">
                  <CustomPhoneInput
                    value={form.referee_phone}
                    onChange={(value) => set("referee_phone")(value || "")}
                  />
                </Field>
                <Field label="Relationship" required={false}>
                  <input
                    className={fieldClass}
                    value={form.referee_relationship}
                    onChange={(e) =>
                      set("referee_relationship")(e.target.value)
                    }
                    placeholder="e.g. Former employer"
                  />
                </Field>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-900 mb-1">
                Guarantor
              </h4>
              <p className="text-xs text-gray-500 mb-4">
                Someone who agrees to vouch for you financially.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Full Name">
                  <input
                    className={fieldClass}
                    value={form.guarantor_name}
                    onChange={(e) => set("guarantor_name")(e.target.value)}
                    placeholder="Guarantor name"
                  />
                </Field>
                <Field label="Phone Number">
                  <CustomPhoneInput
                    value={form.guarantor_phone}
                    onChange={(value) => set("guarantor_phone")(value || "")}
                  />
                </Field>
                <Field label="Relationship" required={false}>
                  <input
                    className={fieldClass}
                    value={form.guarantor_relationship}
                    onChange={(e) =>
                      set("guarantor_relationship")(e.target.value)
                    }
                    placeholder="e.g. Parent, Spouse"
                  />
                </Field>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}

        <div className="flex items-center gap-3 pt-4">
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setStep((s) => s - 1);
                setError("");
              }}
              className="flex items-center gap-1 px-4 py-3 border-2 border-gray-200 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-all"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              disabled={!stepValid}
              onClick={() => {
                setStep((s) => s + 1);
                setError("");
              }}
              className="flex-1 flex items-center justify-center gap-1 px-4 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!stepValid || isSubmitting}
              onClick={handleSubmit}
              className="flex-1 px-4 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </button>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
