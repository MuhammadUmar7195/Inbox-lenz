"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { HiOutlineClock } from "react-icons/hi2";
import { RiSparklingFill } from "react-icons/ri";
import {
  TbAlertTriangle,
  TbArchive,
  TbFolder,
  TbListCheck,
  TbSearch,
  TbSend,
  TbTrash,
} from "react-icons/tb";

type UseCaseData = {
  subject: string;
  category: string;
  historyContext?: string;
  messages: {
    sender: string;
    role: string;
    avatar: string;
    avatarBg: string;
    time: string;
    content: string;
    conflict?: string;
  }[];
  summary: {
    tldr: string;
    actionItems: { task: string; owner: string; done: boolean }[];
    owners: string[];
    deadline: string;
    contradiction: string;
    replyDraft: string;
  };
};

const useCases: Record<string, UseCaseData> = {
  pm: {
    subject: "Urgent: Updated Launch Timeline & Indigo Branding Feedback",
    category: "Busy Executives & PMs",
    historyContext: "Analyzed 5 previous emails from May 12-19",
    messages: [
      {
        sender: "Olivia R.",
        role: "Client",
        avatar: "OR",
        avatarBg: "from-indigo-500 to-purple-600",
        time: "9:14 AM",
        content:
          "Draft looks great, but we want the primary brand color to be Indigo instead of Blue. Also, we must launch by Thursday 9 AM instead of Friday. Can we do this?",
      },
      {
        sender: "David K.",
        role: "Design",
        avatar: "DK",
        avatarBg: "from-amber-500 to-orange-600",
        time: "9:31 AM",
        content:
          "Thursday morning is tight because I have to re-export assets. If we get the final copy by tomorrow 2 PM, I can have everything finished by tomorrow EOD.",
      },
      {
        sender: "Sarah L.",
        role: "Copywriter",
        avatar: "SL",
        avatarBg: "from-teal-400 to-emerald-600",
        time: "10:02 AM",
        content:
          "The original brief said Blue, but I can deliver Indigo homepage copy by tomorrow 2 PM. I have added the draft document to our team drive. Marcus, which one is correct?",
        conflict: "Style Conflict: Blue vs Indigo",
      },
      {
        sender: "Marcus V.",
        role: "PM",
        avatar: "MV",
        avatarBg: "from-pink-500 to-rose-600",
        time: "10:15 AM",
        content:
          "Excellent. Olivia just signed off on the copy draft! @David, I will coordinate launch for Thursday 9 AM once you apply the Indigo brand styles.",
      },
    ],
    summary: {
      tldr: "Launch rescheduled to Thursday 9:00 AM. David will apply Indigo color theme by tomorrow EOD. Sarah delivering copy tomorrow 2:00 PM (already client-approved).",
      actionItems: [
        {
          owner: "Sarah (Copy)",
          task: "Deliver homepage copy (Due: Tomorrow 2 PM)",
          done: false,
        },
        {
          owner: "David (Design)",
          task: "Export Indigo assets (Due: Tomorrow EOD)",
          done: false,
        },
        {
          owner: "Marcus (PM)",
          task: "Coordinate launch for Thursday 9 AM",
          done: false,
        },
      ],
      owners: ["Sarah", "David", "Marcus"],
      deadline: "Thursday, 9:00 AM",
      contradiction:
        "Style mismatch: The original project brief specified Blue, but the client feedback requested Indigo color theme instead.",
      replyDraft:
        "Hi Olivia, copy is approved and David will apply Indigo color assets by tomorrow EOD. We are on track for Thursday 9 AM launch.",
    },
  },
  sales: {
    subject: "Customer Handover: ACME Corp Enterprise Renewal Delay",
    category: "Support & Sales Reps",
    historyContext: "Analyzed CRM logs & SSO setup history",
    messages: [
      {
        sender: "John D.",
        role: "Sales Mgr",
        avatar: "JD",
        avatarBg: "from-blue-500 to-cyan-600",
        time: "11:20 AM",
        content:
          "Hey team, ACME Corp renewal is delayed. They are asking about the SSO integration details and pricing for 500+ seats. Can support chime in?",
      },
      {
        sender: "Clara M.",
        role: "Support Lead",
        avatar: "CM",
        avatarBg: "from-purple-500 to-pink-600",
        time: "11:45 AM",
        content:
          "Support handled SSO for them last week. Here is the setup link. They had issues with SAML SSO but it's resolved. Seats pricing needs finance sign-off.",
      },
      {
        sender: "Robert S.",
        role: "Finance",
        avatar: "RS",
        avatarBg: "from-teal-500 to-emerald-600",
        time: "12:10 PM",
        content:
          "Wait, Salesforce says they already paid for SSO on the last contract, but John says they are asking for it again? SSO is included in Enterprise tier. Seats pricing is $18/seat/mo for 500+ users.",
        conflict: "Account Mismatch: Double SSO payment query",
      },
    ],
    summary: {
      tldr: "ACME Corp renewal delayed. SAML SSO setup resolved by Clara last week. Robert (Finance) approved Enterprise seat pricing at $18/seat/mo and drafted quote.",
      actionItems: [
        {
          owner: "Clara (Support)",
          task: "Verify SSO integration stability",
          done: true,
        },
        { owner: "John (Sales)", task: "Send renewal quote to ACME Corp", done: false },
      ],
      owners: ["Clara", "Robert", "John"],
      deadline: "Today, 5:00 PM",
      contradiction:
        "Double Payment Flag: Salesforce CRM logs indicate SSO features were pre-paid in the initial tier, conflicting with renewal invoices.",
      replyDraft:
        "Hi John, the SSO setup is complete, and Robert has approved the $18/seat/mo pricing. The renewal quote is ready to be sent to ACME Corp.",
    },
  },
  freelance: {
    subject: "Feedback: Website Redesign V2 & Handoff Schedule",
    category: "Freelancers & Agencies",
    historyContext: "Analyzed Figma comments & Slack feedback digest",
    messages: [
      {
        sender: "Emma S.",
        role: "Client",
        avatar: "ES",
        avatarBg: "from-rose-500 to-orange-500",
        time: "2:10 PM",
        content:
          "We love the new layouts! Can we add a testimonial carousel on the homepage, and we need to fix the alignment of the footer on mobile. Also, when is the final handoff?",
      },
      {
        sender: "Lucas G.",
        role: "Dev",
        avatar: "LG",
        avatarBg: "from-green-500 to-teal-600",
        time: "2:45 PM",
        content:
          "I can fix the footer alignment today. Testimonial carousel will take another day. Final handoff on Friday EOD works if we get testimonial content today.",
      },
      {
        sender: "Emma S.",
        role: "Client",
        avatar: "ES",
        avatarBg: "from-rose-500 to-orange-500",
        time: "3:05 PM",
        content:
          "Wait, didn't we agree to do the final handoff on Wednesday? Oh, Friday is fine as long as Lucas adds the testimonial section. Here is the content.",
        conflict: "Timeline Mismatch: Wednesday vs Friday",
      },
    ],
    summary: {
      tldr: "Client approved redesign. Lucas fixing mobile footer alignment today and adding testimonial carousel. Handoff locked for Friday EOD.",
      actionItems: [
        { owner: "Lucas (Dev)", task: "Fix mobile footer alignment today", done: false },
        {
          owner: "Lucas (Dev)",
          task: "Build homepage testimonial carousel",
          done: false,
        },
        {
          owner: "Lucas (Dev)",
          task: "Final project handoff (Due: Friday EOD)",
          done: false,
        },
      ],
      owners: ["Emma", "Lucas"],
      deadline: "Friday, 5:00 PM",
      contradiction:
        "Timeline Conflict: Client initially requested Wednesday handoff, but agreed to Friday EOD to accommodate carousel dev time.",
      replyDraft:
        "Hi Emma, thanks for the testimonials! Lucas is fixing the footer alignment today and will complete the carousel by tomorrow. On track for Friday handoff.",
    },
  },
  student: {
    subject: "Midterm Presentation slides division and practice time",
    category: "Students & Researchers",
    historyContext: "Analyzed midterm syllabus & project specs",
    messages: [
      {
        sender: "Alex M.",
        role: "Student",
        avatar: "AM",
        avatarBg: "from-fuchsia-500 to-pink-600",
        time: "4:30 PM",
        content:
          "Hey guys, our midterm presentation is next Tuesday. We need to split the slide deck, run a practice session, and finalize the research data.",
      },
      {
        sender: "Zoe T.",
        role: "Student",
        avatar: "ZT",
        avatarBg: "from-cyan-500 to-blue-600",
        time: "4:52 PM",
        content:
          "I can analyze the research dataset and write the findings slides by Friday night. Who is doing the slides design?",
      },
      {
        sender: "Ryan B.",
        role: "Student",
        avatar: "RB",
        avatarBg: "from-yellow-500 to-orange-600",
        time: "5:15 PM",
        content:
          "The assignment sheet says 10 slides max, but Zoe suggested doing 15 slides. Let's stick to 10. I'll do slides design and formatting. Practice Sunday at 4 PM.",
        conflict: "Spec Mismatch: 10 vs 15 slides limit",
      },
      {
        sender: "Alex M.",
        role: "Student",
        avatar: "AM",
        avatarBg: "from-fuchsia-500 to-pink-600",
        time: "5:30 PM",
        content:
          "Perfect, I'll write the intro and conclusion slides. Practice set for Sunday 4 PM on Zoom.",
      },
    ],
    summary: {
      tldr: "Midterm presentation next Tuesday. Zoe analyzing research by Friday. Ryan formatting deck. Group practice set for Sunday 4:00 PM on Zoom.",
      actionItems: [
        {
          owner: "Zoe (Student)",
          task: "Analyze research data & findings (Due: Fri)",
          done: false,
        },
        {
          owner: "Alex (Student)",
          task: "Write intro & conclusion slides (Due: Sat)",
          done: false,
        },
        {
          owner: "Ryan (Student)",
          task: "Format and design slides deck (Due: Sat EOD)",
          done: false,
        },
        { owner: "Group", task: "Practice session Sunday 4:00 PM on Zoom", done: false },
      ],
      owners: ["Zoe", "Alex", "Ryan", "Group"],
      deadline: "Sunday, 4:00 PM",
      contradiction:
        "Syllabus Alert: Zoe proposed creating 15 content slides, but assignment specs enforce a strict maximum of 10 slides.",
      replyDraft:
        "Hi team, Zoe will send findings by Friday night, Alex will do intro/conclusion by Saturday, and Ryan will design the deck. See you all Sunday at 4 PM for Zoom practice.",
    },
  },
};

export function HeroAnimation() {
  const [activeTab, setActiveTab] = useState<keyof typeof useCases>("pm");
  const [loading, setLoading] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    useCases[activeTab].summary.actionItems.forEach((item, idx) => {
      initial[`${activeTab}-${idx}`] = item.done;
    });
    setCheckedItems(initial);
    setCopyStatus("idle");
  }, [activeTab]);

  const handleTabChange = (key: keyof typeof useCases) => {
    if (key === activeTab) return;
    setLoading(true);
    setActiveTab(key);
    setTimeout(() => {
      setLoading(false);
    }, 450);
  };

  const toggleItem = (idx: number) => {
    const key = `${activeTab}-${idx}`;
    setCheckedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleCopy = () => {
    setCopyStatus("copied");
    setTimeout(() => {
      setCopyStatus("idle");
    }, 2000);
  };

  const currentData = useCases[activeTab];

  return (
    <div className="hero-anim-root w-full">
      {/* ── outer glow ring ── */}
      <div className="hero-anim-glow" />

      {/* ── main card ── */}
      <div className="hero-anim-card">
        {/* Browser / Email Header */}
        <div className="hero-anim-header">
          {/* Windows-like window buttons */}
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
          </div>

          {/* Address / Search Bar */}
          <div className="flex max-w-xs flex-1 items-center gap-2 rounded-lg bg-zinc-100 px-3 py-1 text-xs text-zinc-400 dark:bg-zinc-900/60 dark:text-zinc-500">
            <TbSearch className="h-3 w-3" />
            <span className="truncate">mail.google.com/mail/u/0/#inbox</span>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-3 text-zinc-400 dark:text-zinc-500">
            <TbArchive className="h-3.5 w-3.5" />
            <TbAlertTriangle className="h-3.5 w-3.5" />
            <TbTrash className="h-3.5 w-3.5" />
            <span className="h-3 w-px bg-zinc-200 dark:bg-zinc-800" />
            <TbFolder className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* ── workspace content ── */}
        <div className="hero-anim-workspace">
          {/* ── left: email client content ── */}
          <div className="hero-anim-left">
            <div key={activeTab + "-scanner"} className="hero-anim-scanner" />

            {/* Email Tab Navigation */}
            <div className="flex gap-1 rounded-lg border-b border-zinc-100 bg-zinc-50/40 p-1 dark:border-zinc-800 dark:bg-zinc-900/10">
              {(Object.keys(useCases) as Array<keyof typeof useCases>).map((key) => (
                <button
                  key={key}
                  onClick={() => handleTabChange(key)}
                  className={`pointer-events-auto flex-1 rounded-md py-1 text-center text-[9px] font-semibold transition duration-200 ${
                    activeTab === key
                      ? "bg-brand-600 text-white shadow-sm dark:bg-brand-500"
                      : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800/40 dark:hover:text-zinc-200"
                  }`}
                >
                  {key === "pm"
                    ? "PMs"
                    : key === "sales"
                      ? "Sales"
                      : key === "freelance"
                        ? "Freelancers"
                        : "Students"}
                </button>
              ))}
            </div>

            {/* Email Subject Line & Badges */}
            <div className="mt-1 flex items-start justify-between border-b border-zinc-100 pb-2.5 dark:border-zinc-800/60">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[8px] font-bold text-brand-700 dark:bg-brand-950/40 dark:text-brand-400">
                    Inbox
                  </span>
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[8px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {currentData.category}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-[10.5px] font-bold leading-tight text-zinc-800 dark:text-zinc-100">
                  {currentData.subject}
                </h2>
              </div>
              <span className="whitespace-nowrap text-[8px] text-zinc-400">
                {currentData.messages.length} messages
              </span>
            </div>

            {/* stacked email list */}
            <div className="custom-scrollbar max-h-[300px] space-y-2 overflow-y-auto pr-0.5">
              {currentData.messages.map((msg, idx) => (
                <div
                  key={activeTab + "-row-" + idx}
                  className={`hero-anim-email-row anim-${idx + 1}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${msg.avatarBg} text-[10px] font-bold text-white shadow-sm`}
                  >
                    {msg.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="truncate text-[10px] font-bold text-zinc-700 dark:text-zinc-200">
                        {msg.sender}{" "}
                        <span className="text-[8px] font-normal text-zinc-400">
                          ({msg.role})
                        </span>
                      </span>
                      <span className="text-[8px] text-zinc-400">{msg.time}</span>
                    </div>
                    <p className="mt-0.5 text-[9px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {msg.content}
                    </p>
                    {msg.conflict && (
                      <div className="mt-1">
                        <span className="inline-flex items-center gap-1 rounded border border-amber-200/40 bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/40 dark:text-amber-300">
                          ⚠️ Contradiction: {msg.conflict}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── right: Inbox Lenz Sidebar ── */}
          <div className="hero-anim-right border-l border-zinc-100 text-left dark:border-zinc-800">
            {/* AI Summarizing Loader */}
            {loading && (
              <div className="hero-anim-loader">
                <Image
                  src="/icon.png"
                  alt="Inbox Lenz Logo"
                  width={20}
                  height={20}
                  className="h-5 w-5 animate-pulse"
                />
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400">
                    Inbox Lenz
                  </span>
                  <span className="text-[8px] text-zinc-400 dark:text-zinc-500">
                    Scanning {currentData.messages.length} messages
                  </span>
                </div>
              </div>
            )}

            {/* AI Summary Content */}
            <div className="hero-anim-ai-content flex flex-1 flex-col justify-between">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between border-b border-brand-100 pb-2 dark:border-brand-900/40">
                  <div className="flex items-center gap-1.5">
                    <Image
                      src="/icon.png"
                      alt="Inbox Lenz Logo"
                      width={14}
                      height={14}
                      className="h-3.5 w-3.5"
                    />
                    <span className="text-[9.5px] font-bold text-brand-700 dark:text-brand-300">
                      Inbox Lenz
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[7px] font-bold text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                    Active
                  </span>
                </div>

                {/* History Context Banner */}
                {currentData.historyContext && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-md border border-indigo-100/50 bg-indigo-50/60 px-2 py-1 text-[8.5px] font-bold text-indigo-700 dark:border-indigo-900/20 dark:bg-indigo-950/30 dark:text-indigo-300">
                    <RiSparklingFill className="h-2.5 w-2.5 shrink-0 text-indigo-500" />
                    <span>{currentData.historyContext}</span>
                  </div>
                )}

                {/* TLDR Summary */}
                <div className="mt-2.5">
                  <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">
                    TLDR Summary
                  </span>
                  <p className="mt-0.5 text-[9px] leading-normal text-zinc-600 dark:text-zinc-300">
                    {currentData.summary.tldr}
                  </p>
                </div>

                {/* Action Items */}
                <div className="mt-3">
                  <div className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wider text-zinc-400">
                    <TbListCheck className="h-2.5 w-2.5" /> Action Items
                  </div>

                  <div className="mt-1 space-y-1">
                    {currentData.summary.actionItems.map((item, idx) => {
                      const itemKey = `${activeTab}-${idx}`;
                      const isChecked = checkedItems[itemKey] || false;
                      return (
                        <div
                          key={idx}
                          onClick={() => toggleItem(idx)}
                          className="group pointer-events-auto flex cursor-pointer items-start gap-1.5"
                        >
                          <span
                            className={`mt-0.5 flex h-3 w-3 shrink-0 items-center justify-center rounded border transition duration-200 ${
                              isChecked
                                ? "border-emerald-500 bg-emerald-500 text-white dark:border-emerald-600 dark:bg-emerald-600"
                                : "border-zinc-300 group-hover:border-zinc-400 dark:border-zinc-700 dark:group-hover:border-zinc-600"
                            } text-[8px]`}
                          >
                            {isChecked && "✓"}
                          </span>
                          <p
                            className={`text-[9px] leading-tight transition duration-200 ${
                              isChecked
                                ? "text-zinc-400 line-through dark:text-zinc-600"
                                : "text-zinc-500 dark:text-zinc-400"
                            }`}
                          >
                            <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                              {item.owner.split(" ")[0]}:
                            </span>{" "}
                            {item.task}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Owners & Deadline Date in flex row wrap */}
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-zinc-100 pt-2.5 dark:border-zinc-800/60">
                  <div>
                    <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">
                      Owners
                    </span>
                    <div className="mt-0.5 flex flex-wrap gap-1">
                      {currentData.summary.owners.map((owner) => (
                        <span
                          key={owner}
                          className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[7.5px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        >
                          {owner}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">
                      Deadline Date
                    </span>
                    <div className="mt-0.5">
                      <span className="inline-flex items-center gap-1 rounded border border-rose-100/50 bg-rose-50 px-1.5 py-0.5 text-[7.5px] font-bold text-rose-600 dark:border-rose-900/20 dark:bg-rose-950/30 dark:text-rose-400">
                        <HiOutlineClock className="h-2.5 w-2.5" />
                        <span>{currentData.summary.deadline}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contradiction Alert Box (Yellow Box) */}
                {currentData.summary.contradiction && (
                  <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-2 text-[8px] text-amber-800 dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-300">
                    <div className="flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
                      <span>⚠️ Contradiction Detected</span>
                    </div>
                    <p className="mt-0.5 text-[7.5px] leading-normal">
                      {currentData.summary.contradiction}
                    </p>
                  </div>
                )}
              </div>

              {/* Reply draft button */}
              <div className="mt-3 rounded-lg border border-brand-100 bg-brand-50/50 p-2 dark:border-brand-950/60 dark:bg-brand-950/20">
                <div className="flex items-center gap-1 text-[8px] font-bold text-brand-600 dark:text-brand-400">
                  <TbSend className="h-2.5 w-2.5" />
                  <span>Smart Reply Draft Ready</span>
                </div>
                <p className="mt-1 text-[8.5px] italic leading-relaxed text-zinc-500 dark:text-zinc-400">
                  &ldquo;{currentData.summary.replyDraft}&rdquo;
                </p>
                <div className="mt-2 flex items-center justify-end">
                  <button
                    onClick={handleCopy}
                    className={`pointer-events-auto rounded px-2.5 py-0.5 text-[7.5px] font-bold text-white transition duration-200 active:scale-95 ${
                      copyStatus === "copied"
                        ? "bg-emerald-600 hover:bg-emerald-500"
                        : "bg-brand-600 hover:bg-brand-500"
                    }`}
                  >
                    {copyStatus === "copied" ? "✓ Copied!" : "Copy to Clipboard"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── floating badge — time saved ── */}
      <div className="hero-anim-floating-badge">
        <Image src="/icon.png" alt="" width={16} height={16} className="h-4 w-4" />
        <div>
          <p className="text-[10px] font-bold leading-tight text-zinc-800 dark:text-zinc-100">
            12 minutes saved
          </p>
          <p className="mt-0.5 text-[8px] leading-none text-zinc-400 dark:text-zinc-500">
            vs 15 min reading
          </p>
        </div>
      </div>
    </div>
  );
}
