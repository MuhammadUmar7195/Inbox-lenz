import { PageHeader } from "@/components/PageHeader";
import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConnectExtensionClient } from "./ConnectExtensionClient";

export const metadata: Metadata = {
  title: "Connect extension",
};

type Props = {
  searchParams: Promise<{ ext?: string }>;
};

export default async function ConnectExtensionPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in?redirect_url=/connect-extension");
  }

  const params = await searchParams;
  const extensionId = params.ext ?? "";

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-20">
      <PageHeader
        label="Extension"
        title="Connect extension"
        description="Link your Inbox Lenz account to the Chrome extension so you can summarize threads with your free or Pro plan."
      />
      <ConnectExtensionClient extensionId={extensionId} />
    </div>
  );
}
