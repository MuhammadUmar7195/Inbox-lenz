"use client";

import { SignUp } from "@clerk/nextjs";
import { ClerkAuthPanel, useClerkAppearance } from "@/components/ClerkAuthPanel";

export default function SignUpPage() {
  const appearance = useClerkAppearance();

  return (
    <ClerkAuthPanel>
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        forceRedirectUrl="/connect-extension"
        fallbackRedirectUrl="/connect-extension"
        appearance={appearance}
      />
    </ClerkAuthPanel>
  );
}
