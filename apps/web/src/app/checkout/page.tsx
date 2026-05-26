import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in?redirect_url=/checkout");
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-20">
      <PageHeader
        label="Pro"
        title="Upgrade to Pro"
        description="$5 for unlimited summaries every 3 months. Payment is simulated for now — wire a real gateway when you're ready."
      />
      <CheckoutForm />
    </div>
  );
}
