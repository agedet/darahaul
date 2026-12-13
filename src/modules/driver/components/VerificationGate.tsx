import type { ReactNode } from "react";
import { Clock, ShieldAlert, LogOut } from "lucide-react";
import { useUserAuth } from "@/modules/authentication/providers/context/useAuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/**
 * Gates the whole /driver area: drivers who have submitted their onboarding
 * application but are not yet verified see a "pending verification" screen
 * instead of the dashboard.
 */
const VerificationGate = ({ children }: { children: ReactNode }) => {
  const { user, isLoading, logout } = useUserAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const status = user?.driver?.verificationStatus;
  const submitted = !!user?.driver?.onboardingSubmittedAt;

  if (submitted && status !== "Approved") {
    const rejected = status === "Rejected";
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-4">
        <div className="max-w-lg w-full text-center space-y-6">
          <div
            className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${
              rejected ? "bg-red-100" : "bg-amber-100"
            }`}
          >
            {rejected ? (
              <ShieldAlert className="w-8 h-8 text-red-600" />
            ) : (
              <Clock className="w-8 h-8 text-amber-600" />
            )}
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-gray-950">
              {rejected
                ? "Verification unsuccessful"
                : "Verification in progress"}
            </h1>
            <p className="text-sm text-gray-600">
              {rejected
                ? "Your onboarding application could not be verified. Please contact support or resubmit your application."
                : "Your onboarding application has been received and is undergoing verification. You will get access to your dashboard once an administrator approves your documents. We have also sent you an email confirming receipt."}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Badge
              variant={rejected ? "destructive" : "secondary"}
              className="text-sm px-3 py-1"
            >
              {status || "Pending"}
            </Badge>
          </div>
          <Button variant="outline" onClick={() => void logout()}>
            <LogOut className="w-4 h-4 mr-2" /> Sign out
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default VerificationGate;
