import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Form } from "@/components/ui/form";
import TextInputField from "@/components/TextInputField";
import SelectField from "@/components/SelectField";
import {
  useUpdateInvitation,
  type Invitation,
  type UpdateInvitationPayload,
} from "../hooks/useInvitations";

const editInvitationSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone_number: z.string().optional(),
  role: z.string().min(1, "A role must be selected"),
});

type EditInvitationFormValues = z.infer<typeof editInvitationSchema>;

interface EditInvitationDialogProps {
  invitation: Invitation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleOptions: { value: string; label: string }[];
}

export const EditInvitationDialog = ({
  invitation,
  open,
  onOpenChange,
  roleOptions,
}: EditInvitationDialogProps) => {
  const updateInvitation = useUpdateInvitation();

  const form = useForm<EditInvitationFormValues>({
    resolver: zodResolver(editInvitationSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone_number: "",
      role: "",
    },
  });

  useEffect(() => {
    if (invitation) {
      form.reset({
        first_name: invitation.first_name,
        last_name: invitation.last_name,
        email: invitation.email,
        phone_number: invitation.phone_number ?? "",
        role: invitation.role,
      });
    }
  }, [invitation, form]);

  async function onSubmit(values: EditInvitationFormValues) {
    if (!invitation) return;
    try {
      const payload: UpdateInvitationPayload = {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone_number: values.phone_number || undefined,
        role: values.role,
      };
      await updateInvitation.mutateAsync({ id: invitation.id, payload });
      toast.success("Invitation updated");
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error?.message || "Failed to update invitation");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Invitation</DialogTitle>
          <DialogDescription>
            Update the invitation details. The invite link stays the same —
            use Resend to send an updated email.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-4 py-2"
          >
            <div className="grid grid-cols-2 gap-4">
              <TextInputField
                control={form.control}
                name="first_name"
                label="First Name"
              />
              <TextInputField
                control={form.control}
                name="last_name"
                label="Last Name"
              />
            </div>
            <TextInputField
              control={form.control}
              name="email"
              label="Email Address"
              type="email"
            />
            <TextInputField
              control={form.control}
              name="phone_number"
              label="Phone Number"
              type="tel"
            />
            <SelectField
              control={form.control}
              name="role"
              label="Role"
              options={roleOptions}
            />
            <DialogFooter className="pt-4">
              <Button type="submit" disabled={updateInvitation.isPending}>
                {updateInvitation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
