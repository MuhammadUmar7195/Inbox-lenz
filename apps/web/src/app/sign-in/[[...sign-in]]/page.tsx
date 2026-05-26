"use client";

import { SignIn } from "@clerk/nextjs";
import { ClerkAuthPanel, useClerkAppearance } from "@/components/ClerkAuthPanel";

export default function SignInPage() {
  const appearance = useClerkAppearance();

  return (
    <ClerkAuthPanel>
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        forceRedirectUrl="/connect-extension"
        fallbackRedirectUrl="/connect-extension"
        appearance={appearance}
      />
    </ClerkAuthPanel>
  );
}
