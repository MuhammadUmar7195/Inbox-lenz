"use client";

import { SITE } from "@/lib/site";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-subtle bg-surface px-4 py-2.5 text-sm transition focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:focus:border-brand-500 dark:focus:ring-brand-500/30";

export function SupportForm() {
  const { user } = useUser();
  const [name, setName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.primaryEmailAddress?.emailAddress ?? "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = encodeURIComponent(`From: ${name} <${email}>\n\n${message}`);
    const mailto = `mailto:${SITE.supportEmail}?subject=${encodeURIComponent(subject)}&body=${body}`;
    window.location.href = mailto;
    setSent(true);
  };

  if (sent) {
    return (
      <div className="card mt-10 border-green-200 bg-green-50/80 p-6 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-200">
        Your email client should open with your message addressed to{" "}
        <strong>{SITE.supportEmail}</strong>. Send it to complete your request.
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
      <button type="submit" className="btn-primary w-full">
        Email support team
      </button>
    </form>
  );
}
