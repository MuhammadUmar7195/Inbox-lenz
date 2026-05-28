"use client";

import { ClerkAuthPanel, useClerkAppearance } from "@/components/ClerkAuthPanel";
import { SignIn, useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export default function SignInPage() {
  const appearance = useClerkAppearance();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      toast.info("You already sign in and connected. Enjoy your extension!", {
        id: "already-signed-in",
      });
      router.replace("/");
    }
  }, [isSignedIn, router]);

  return (
    <ClerkAuthPanel>
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        forceRedirectUrl="/"
        fallbackRedirectUrl="/"
        appearance={appearance}
      />
    </ClerkAuthPanel>
  );
}
