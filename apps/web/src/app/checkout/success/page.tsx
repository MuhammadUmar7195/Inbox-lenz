import { PageHeader } from "@/components/PageHeader";
import Link from "next/link";

export const metadata = {
  title: "Payment Successful",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6 sm:py-24">
      <div className="flex justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
          <svg
            className="h-8 w-8 text-green-600 dark:text-green-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      </div>

      <PageHeader
        title="Payment Successful!"
        description="Thank you for upgrading to Inbox Lenz Pro. Your account features are being unlocked as we speak."
      />

      <div className="mt-10 space-y-4">
        <p className="text-muted text-sm">
          You can now close this window and refresh the extension to see your new limits.
        </p>
        <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:justify-center">
          <Link href="/" className="btn-primary px-8">
            Go to Homepage
          </Link>
          <Link href="/docs" className="btn-secondary px-8">
            View Documentation
          </Link>
        </div>
      </div>
    </div>
  );
}
