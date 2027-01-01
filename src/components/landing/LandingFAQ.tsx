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
    id: "faq-ai-data",
    question: "How does Nuvio AI use my data?",
    answer:
      "Nuvio AI only accesses the workspace pages, tasks, and meeting transcripts you authorize. Your content is never used to train third-party foundation models, and all workspace data stays encrypted in transit and at rest with strict permission boundaries.",
  },
  {
    id: "faq-invoices",
    question: "Where can I find my invoices?",
    answer:
      "Workspace owners and billing admins can view, download, and share past invoices at any time under Settings & members → Billing → Invoices. PDF receipts are also emailed automatically to your primary billing address after each renewal.",
  },
  {
    id: "faq-payments",
    question: "What are your accepted payment methods?",
    answer:
      "We accept UPI, RuPay, major credit and debit cards (Visa, Mastercard, and American Express), and net banking/annual invoicing in INR (₹) for Business and Enterprise plans.",
  },
  {
    id: "faq-block",
    question: "What is a block?",
    answer:
      "Every piece of content you add to a Nuvio page—a paragraph, heading, to-do item, table, callout, code snippet, or embedded database—is a single block. Blocks can be typed with the / command menu, rearranged freely, and edited in real time.",
  },
  {
    id: "faq-block-limit",
    question: "What happens when I go over the block storage limit on a Free Plan?",
    answer:
      "Nothing you created is ever deleted. Individual Free workspaces include unlimited blocks, and multi-member Free workspaces can upgrade to Plus at any time or archive unused content to keep creating new blocks without interruption.",
  },
  {
    id: "faq-ai-credits",
    question: "How do AI credits work?",
    answer:
      "Every Nuvio plan includes complimentary Nuvio AI responses to try summaries, Q&A, and live meeting notes. Paid plans unlock higher monthly allowances and pooled workspace credits that reset on your billing cycle date.",
  },
  {
    id: "faq-students",
    question: "Do you offer student discounts?",
    answer:
      "Yes. Verified students and educators with an accredited academic email address receive Nuvio Plus for free on individual workspaces, along with discounted team tiers for approved student organizations.",
  },
  {
    id: "faq-analytics",
    question: "What do the different analytics tiers mean?",
    answer:
      "Basic analytics tracks page views and recent editors over the last 7 days. Advanced workspace analytics adds 90-day history, content engagement trends, active member heatmaps, and exportable audit logs for Business and Enterprise plans.",
  },
  {
    id: "faq-pricing-calc",
    question: "How is pricing calculated for the paid plans?",
    answer:
      "Paid plans are billed per active workspace member seat, either monthly or annually (annual billing saves up to 20%). Guests with view or comment access on individual shared pages are included at no extra charge up to your plan's guest limit.",
  },
  {
    id: "faq-add-member-charge",
    question: "How do I get charged when I add members to my workspace?",
    answer:
      "When you invite a new member mid-cycle, we calculate a prorated charge for the remaining days in your current billing period and add it to your next invoice—so you only pay for the exact time they use Nuvio.",
  },
  {
    id: "faq-add-remove",
    question: "How does adding and removing members work?",
    answer:
      "Admins can invite teammates via email or domain rules and adjust roles (Full access, Can edit, Can view) right from the Share popover or Settings. Removing a member immediately revokes access while preserving all shared docs and history.",
  },
  {
    id: "faq-seats",
    question: "How are paid seats counted?",
    answer:
      "Each person added to your workspace as a Member counts as one paid seat across all shared teamspaces and private pages. Deactivated members and external page-level guests do not occupy paid seats.",
  },
  {
    id: "faq-change-plans",
    question: "What happens when I change plans?",
    answer:
      "Upgrades take effect immediately with prorated billing for the rest of your cycle. Downgrades apply at the end of your current billing period, so you retain all paid features through the time you already paid for.",
  },
  {
    id: "faq-cancel",
    question: "How do I cancel my paid plan?",
    answer:
      "You can downgrade to the Free plan at any time under Settings & members → Billing. Your workspace remains intact through the end of your paid cycle, with zero cancellation fees or lock-in.",
  },
  {
    id: "faq-payment-fails",
    question: "What happens if my payment fails? Like if my credit card expires?",
    answer:
      "We retry failed payments automatically over several days and notify workspace billing admins by email so you can update your card without losing access. Your pages, tasks, and databases stay safe throughout the grace period.",
  },
  {
    id: "faq-change-payment",
    question: "Can I change my payment method?",
    answer:
      "Yes. Visit Settings & members → Billing → Payment method to update your card, switch billing contacts, or move from monthly card billing to annual ACH invoicing at any time.",
  },
  {
    id: "faq-refunds",
    question: "How do refunds work?",
    answer:
      "If you downgrade or cancel within 72 hours of a monthly charge—or 30 days of an annual charge—reach out to support and our billing team can review and issue a full refund to your original payment method.",
  },
  {
    id: "faq-regional-refund",
    question: "What if I live in a region with a mandatory refund policy?",
    answer:
      "We honor all statutory consumer cancellation and refund rights in the EU, UK, and other applicable jurisdictions. Contact billing support with your invoice number and we will process your request promptly.",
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
        "mx-auto w-full max-w-[1040px] px-6 py-20 sm:py-24 transition-colors",
        isDark ? "text-[#EBEBEB]" : "text-[#111111]"
      )}
    >
      <h2 className="text-[36px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.1]">
        Questions &amp; answers
      </h2>

      <div
        className={cn(
          "mt-10 border-t",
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
                className="flex w-full items-center justify-between gap-6 py-5 text-left group"
              >
                <span
                  className={cn(
                    "text-[15.5px] sm:text-[16.5px] font-semibold tracking-[-0.01em] transition-colors",
                    isDark
                      ? "text-[#EBEBEB] group-hover:text-white"
                      : "text-[#111111] group-hover:text-[#374151]"
                  )}
                >
                  {item.question}
                </span>
                <Plus
                  className={cn(
                    "h-5 w-5 shrink-0 transition-transform duration-200",
                    isDark ? "text-[#9B9A97]" : "text-[#111111]",
                    isOpen && "rotate-45"
                  )}
                  strokeWidth={1.75}
                />
              </button>

              {isOpen && (
                <div
                  className={cn(
                    "max-w-[780px] pb-6 pr-8 text-[14.5px] leading-relaxed",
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
          "mt-8 text-[14.5px]",
          isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
        )}
      >
        Learn more in our{" "}
        <Link
          href="/workspace"
          className={cn(
            "underline underline-offset-4 transition-colors",
            isDark
              ? "text-[#C8C7C4] hover:text-white"
              : "text-[#555555] hover:text-[#111111]"
          )}
        >
          help center
        </Link>
        .
      </p>
    </section>
  );
}
