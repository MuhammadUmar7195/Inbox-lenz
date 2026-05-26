"use client";

import { SignUp, useAuth } from "@clerk/nextjs";
import { ClerkAuthPanel, useClerkAppearance } from "@/components/ClerkAuthPanel";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function SignUpPage() {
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
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        forceRedirectUrl="/"
        fallbackRedirectUrl="/"
        appearance={appearance}
      />
    </ClerkAuthPanel>
  );
}
