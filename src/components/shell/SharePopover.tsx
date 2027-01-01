"use client";

import { useState } from "react";
import { Globe, Link2, Users } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { ShareMember } from "@/store/types";
import { Avatar } from "@/components/ui/Avatar";
import { copyToClipboard } from "@/lib/utils";

export function SharePopover({ inlineOpen = false }: { inlineOpen?: boolean }) {
  const sharePopoverOpen = useWorkspaceStore((s) => s.sharePopoverOpen);
  const setSharePopoverOpen = useWorkspaceStore((s) => s.setSharePopoverOpen);
  const shareMembers = useWorkspaceStore((s) => s.shareMembers);
  const inviteShareMember = useWorkspaceStore((s) => s.inviteShareMember);
  const updateShareMemberRole = useWorkspaceStore((s) => s.updateShareMemberRole);
  const shareToWeb = useWorkspaceStore((s) => s.shareToWeb);
  const toggleShareToWeb = useWorkspaceStore((s) => s.toggleShareToWeb);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [inviteValue, setInviteValue] = useState("");

  if (!sharePopoverOpen && !inlineOpen) return null;

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteValue.trim()) return;
    inviteShareMember(inviteValue);
    setInviteValue("");
  }

  async function handleCopy() {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : "https://nuvio.app/q4-product-launch";
    await copyToClipboard(url);
    pushToast("Link copied to clipboard");
  }

  return (
    <div
      className={
        inlineOpen
          ? "w-full max-w-[330px] rounded-xl border border-white/10 bg-[#242424] p-4 shadow-2xl"
          : "fixed left-3 right-3 top-12 z-50 rounded-xl border border-white/10 bg-[#242424] p-4 shadow-2xl sm:left-auto sm:right-4 sm:w-[330px]"
      }
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[13.5px] font-semibold text-[#EBEBEB]">Share this page</h3>
        {!inlineOpen && (
          <button
            type="button"
            onClick={() => setSharePopoverOpen(false)}
            className="text-[11px] text-[#9B9A97] hover:text-[#EBEBEB]"
          >
            Done
          </button>
        )}
      </div>

      <form onSubmit={handleInvite} className="flex items-center gap-2 mb-3.5">
        <input
          type="text"
          value={inviteValue}
          onChange={(e) => setInviteValue(e.target.value)}
          placeholder="Invite people, emails, or groups..."
          className="h-8 flex-1 rounded-md border border-white/10 bg-[#1F1F1F] px-2.5 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
        />
        <button
          type="submit"
          className="h-8 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7] transition-colors shrink-0"
        >
          Invite
        </button>
      </form>

      <div className="space-y-2.5 max-h-[210px] overflow-y-auto ws-scroll pr-0.5">
        {shareMembers.map((member, index) => (
          <div key={member.id} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {member.isGroup ? (
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3A3A3A] text-[#EBEBEB]">
                  <Users className="h-3.5 w-3.5" />
                </span>
              ) : (
                <Avatar initials={member.initials} color={member.color} size="md" />
              )}
              <span className="truncate text-[12px] text-[#EBEBEB]">{member.name}</span>
            </div>

            {index === 0 ? (
              <span className="shrink-0 text-[11px] text-[#9B9A97]">Full access</span>
            ) : (
              <select
                value={member.role}
                onChange={(e) =>
                  updateShareMemberRole(member.id, e.target.value as ShareMember["role"])
                }
                aria-label={`Role for ${member.name}`}
                className="shrink-0 cursor-pointer rounded bg-transparent px-1 py-0.5 text-[11px] text-[#9B9A97] outline-none hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <option className="bg-[#242424] text-[#EBEBEB]" value="Full access">
                  Full access
                </option>
                <option className="bg-[#242424] text-[#EBEBEB]" value="Can edit">
                  Can edit
                </option>
                <option className="bg-[#242424] text-[#EBEBEB]" value="Can view">
                  Can view
                </option>
              </select>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#9B9A97] hover:text-[#EBEBEB] transition-colors"
        >
          <Link2 className="h-3.5 w-3.5" />
          Copy link
        </button>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11.5px] text-[#9B9A97]">
            <Globe className="h-3.5 w-3.5" />
            Share to web
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={shareToWeb}
            aria-label="Toggle share to web"
            onClick={toggleShareToWeb}
            className={`relative h-[18px] w-8 rounded-full transition-colors ${
              shareToWeb ? "bg-[#2383E2]" : "bg-[#4B4B4B]"
            }`}
          >
            <span
              className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-transform ${
                shareToWeb ? "left-[16px]" : "left-[2px]"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
