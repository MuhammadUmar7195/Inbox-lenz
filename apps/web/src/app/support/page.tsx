import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SupportForm } from "./SupportForm";

export const metadata: Metadata = {
  title: "Support",
};

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-20">
      <PageHeader
        label="Contact"
        title="Support"
        description="Report a bug, ask about billing, or share feedback. The Inbox Lenz team will get back to you by email."
      />
      <SupportForm />
    </div>
  );
}
