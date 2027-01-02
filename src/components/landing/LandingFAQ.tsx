"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    id: "faq-what-is-nuvio",
    question: "How does Nuvio organize tasks, projects, and teams?",
    answer:
      "Nuvio brings your team's tasks, projects, docs, calendar, focus tools, and real-time discussions into one workspace. Admins assign tasks across projects (like Nuvio Platform or Q1 Product Launch), and assigned members immediately see their tasks on Home and under Tasks & Projects.",
  },
  {
    id: "faq-group-chats",
    question: "How do task-specific group chats work?",
    answer:
      "Every task assigned by an Admin automatically creates its own dedicated group chat room containing the assigned team members and the Admin. Status updates like Doubt, Stuck, In Progress, and Done are logged right inside the thread so everyone shares full context.",
  },
  {
    id: "faq-admin-oversight",
    question: "Is Admin assigned to tasks or able to oversee chats?",
    answer:
      "Admin is not assigned to individual tasks and is not counted in team workload distribution. Instead, Admin has dedicated oversight across every task group chat to monitor progress, answer doubts, resolve flagged messages, and manage team members.",
  },
  {
    id: "faq-statuses",
    question: "What do the task statuses (In Progress, Doubt, Stuck, Done) mean?",
    answer:
      "Members can update any assigned task directly from Home, Tasks & Projects (Kanban, List, or Table), or the task drawer. Marking a task as Doubt or Stuck immediately highlights it on the Admin Task Status Tracker and sends an alert so blockers get cleared faster.",
  },
  {
    id: "faq-free-vs-premium",
    question: "What is the difference between the Free and Premium plans?",
    answer:
      "The Free plan (₹0/seat/month) includes personal and team workspaces, task management, Kanban/List/Table/Calendar views, notes, text-based task group chats, and bottom banner ads. Premium (₹799/seat/month billed annually or ₹999 monthly) removes all ads and unlocks voice notes, WhatsApp automation, Nuvio AI assistance, advanced analytics, deadline risk prediction, 100 GB storage, and workflows.",
  },
  {
    id: "faq-ads",
    question: "Where do ads appear on the Free plan, and how do I remove them?",
    answer:
      "On the Free plan, a single sponsored banner is placed cleanly at the bottom edge of the workspace on both desktop and mobile—never blocking your tasks, editors, or chat inputs. Upgrading to Premium removes all ads instantly across every device.",
  },
  {
    id: "faq-sync",
    question: "Do tasks and chats sync live between Admin and team members?",
    answer:
      "Yes. Nuvio connects directly to Supabase Postgres with live Realtime updates in the Mumbai (ap-south-1) region. When Admin assigns a task or a member updates a status or posts a message, every authorized device sees it automatically without refreshing.",
  },
  {
    id: "faq-mobile",
    question: "Can I install and use Nuvio on my mobile phone?",
    answer:
      "Yes. Nuvio is built as a mobile-first Progressive Web App (PWA) with a bottom navigation bar, swipeable Kanban boards, slide-over sidebar drawer, and offline fallback page. On Android Chrome or iOS Safari, tap 'Add to Home Screen' to use it like a native app.",
  },
  {
    id: "faq-login-roles",
    question: "How do Member and Admin logins work?",
    answer:
      "The /login page provides separate Member and Admin portals verified server-side. Members sign in with their registered email to access only the tasks and group chats assigned to them, while Admin signs in through the Admin portal to assign tasks, manage team members, and monitor the Task Status Tracker.",
  },
  {
    id: "faq-payments",
    question: "Which currency and payment methods does Nuvio support?",
    answer:
      "All Nuvio plans are priced transparently in Indian Rupees (₹). For live subscriptions, we support UPI, RuPay, major credit and debit cards (Visa, Mastercard, American Express), and net banking.",
  },
];

export function LandingFAQ({ theme }: { theme: "light" | "dark" }) {
  const [openIds, setOpenIds] = useState<string[]>([]);
  const isDark = theme === "dark";

  function toggle(id: string) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <section
      id="faq"
      className={cn(
        "mx-auto w-full max-w-[1040px] px-4 sm:px-6 py-14 sm:py-24 transition-colors",
        isDark ? "text-[#EBEBEB]" : "text-[#111111]"
      )}
    >
      <h2 className="text-[28px] sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.12]">
        Questions &amp; answers
      </h2>
      <p
        className={cn(
          "mt-2.5 text-[14px] sm:text-[15px] leading-relaxed",
          isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
        )}
      >
        Everything you need to know about Nuvio tasks, group chats, Admin tracking, plans, and mobile support.
      </p>

      <div
        className={cn(
          "mt-8 sm:mt-10 border-t",
          isDark ? "border-white/[0.1]" : "border-[#E6E6E4]"
        )}
      >
        {FAQ_ITEMS.map((item) => {
          const isOpen = openIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={cn(
                "border-b transition-colors",
                isDark ? "border-white/[0.1]" : "border-[#E6E6E4]"
              )}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 py-4 sm:py-5 text-left group"
              >
                <span
                  className={cn(
                    "text-[14.5px] sm:text-[16px] font-semibold leading-snug tracking-[-0.01em] transition-colors",
                    isDark
                      ? "text-[#EBEBEB] group-hover:text-white"
                      : "text-[#111111] group-hover:text-[#374151]"
                  )}
                >
                  {item.question}
                </span>
                <Plus
                  className={cn(
                    "h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform duration-200",
                    isDark ? "text-[#9B9A97]" : "text-[#111111]",
                    isOpen && "rotate-45"
                  )}
                  strokeWidth={1.75}
                />
              </button>

              {isOpen && (
                <div
                  className={cn(
                    "max-w-[780px] pb-5 pr-4 sm:pb-6 sm:pr-8 text-[13.5px] sm:text-[14.5px] leading-relaxed",
                    isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                  )}
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p
        className={cn(
          "mt-7 text-[13.5px] sm:text-[14.5px]",
          isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
        )}
      >
        Ready to try it?{" "}
        <Link
          href="/login"
          className={cn(
            "font-medium underline underline-offset-4 transition-colors",
            isDark
              ? "text-[#EBEBEB] hover:text-white"
              : "text-[#111111] hover:text-[#555555]"
          )}
        >
          Sign in to your Nuvio workspace
        </Link>
        .
      </p>
    </section>
  );
}
