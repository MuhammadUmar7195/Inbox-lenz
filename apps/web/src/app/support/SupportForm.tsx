"use client";

import { SITE } from "@/lib/site";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-subtle bg-surface px-4 py-2.5 text-sm transition focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-50/20 dark:focus:border-brand-500 dark:focus:ring-brand-500/30";

export function SupportForm() {
  const { user } = useUser();
  const [name, setName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.primaryEmailAddress?.emailAddress ?? "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sentViaEmailJS, setSentViaEmailJS] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      const body = encodeURIComponent(`From: ${name} <${email}>\n\n${message}`);
      const mailto = `mailto:${SITE.supportEmail}?subject=${encodeURIComponent(subject)}&body=${body}`;
      window.location.href = mailto;
      setSentViaEmailJS(false);
      setSent(true);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            from_name: name,
            from_email: email,
            subject: subject,
            message: message,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to send email");
      }

      setSentViaEmailJS(true);
      setSent(true);
    } catch (err: any) {
      console.error("EmailJS Error:", err);
      setError(
        err.message ||
          "An error occurred while sending your message. Please try again later.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="card mt-10 p-6 text-center text-sm">
        {sentViaEmailJS ? (
          <div className="text-green-800 dark:text-green-200">
            <div className="mb-2 text-xl">🎉</div>
            <strong className="mb-1 block text-base">Message Sent Successfully!</strong>
            <p className="text-muted text-xs leading-relaxed">
              Thank you for contacting us. Our support team will respond to you as soon as
              possible.
            </p>
          </div>
        ) : (
          <div className="text-green-800 dark:text-green-200">
            <p className="leading-relaxed">
              Your email client should open with your message addressed to{" "}
              <strong>{SITE.supportEmail}</strong>. Send it to complete your request.
            </p>
          </div>
        )}
        <button
          onClick={() => {
            setSent(false);
            setSubject("");
            setMessage("");
          }}
          className="btn-secondary mt-5 px-4 py-2 text-xs"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card mt-10 space-y-5 p-8">
      <div>
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="subject" className="text-sm font-medium">
          Subject
        </label>
        <input
          id="subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClass}
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 text-xs text-red-800 dark:border-red-900/30 dark:bg-red-950/10 dark:text-red-300">
          <strong>Error: </strong> {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full disabled:opacity-50"
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="h-4 w-4 animate-spin text-white"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Sending...
          </span>
        ) : (
          "Email support team"
        )}
      </button>
    </form>
  );
}
