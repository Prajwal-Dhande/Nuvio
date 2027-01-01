import { HabitItem } from "@/store/types";

export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getLevelInfo(xp: number): {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const levelSize = 100;
  const safeXp = Math.max(0, xp);
  const level = Math.floor(safeXp / levelSize) + 1;
  const currentXp = safeXp % levelSize;
  return {
    level,
    currentXp,
    nextLevelXp: levelSize,
    progressPct: Math.round((currentXp / levelSize) * 100),
  };
}

export function getHabitStreak(
  habitId: string,
  logs: Record<string, string[]>,
  today: Date = new Date()
): number {
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const doneToday = logs[key]?.includes(habitId) ?? false;
    if (doneToday) {
      streak++;
    } else if (i === 0) {
      // Allow current day to still be in progress without breaking yesterday's streak
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function getOverallStreaks(
  habits: HabitItem[],
  logs: Record<string, string[]>,
  today: Date = new Date()
): { currentStreak: number; bestStreak: number; perfectDays30: number } {
  if (habits.length === 0) {
    return { currentStreak: 0, bestStreak: 0, perfectDays30: 0 };
  }

  let currentStreak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const count = (logs[key] ?? []).filter((id) =>
      habits.some((h) => h.id === id)
    ).length;
    if (count > 0) {
      currentStreak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  let bestStreak = 0;
  let running = 0;
  let perfectDays30 = 0;
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const count = (logs[key] ?? []).filter((id) =>
      habits.some((h) => h.id === id)
    ).length;
    if (count > 0) {
      running++;
      bestStreak = Math.max(bestStreak, running);
    } else {
      running = 0;
    }
    if (i < 30 && count >= habits.length) {
      perfectDays30++;
    }
  }

  return { currentStreak, bestStreak, perfectDays30 };
}

export function pageToMarkdown(
  title: string,
  blocks: { type: string; content: string; checked?: boolean; codeBadge?: string; language?: string; tableRows?: string[][] }[]
): string {
  const lines: string[] = [`# ${title}`, ""];
  for (const b of blocks) {
    if (b.type === "heading1") {
      lines.push(`## ${b.content}`, "");
    } else if (b.type === "todo") {
      const box = b.checked ? "[x]" : "[ ]";
      const badge = b.codeBadge ? ` \`${b.codeBadge}\`` : "";
      lines.push(`- ${box} ${b.content}${badge}`);
    } else if (b.type === "callout") {
      lines.push(`> ${b.content}`, "");
    } else if (b.type === "code") {
      lines.push(`\`\`\`${b.language ?? ""}`, b.content, "```", "");
    } else if (b.type === "table" && b.tableRows?.length) {
      const [head, ...rest] = b.tableRows;
      lines.push(`| ${head.join(" | ")} |`);
      lines.push(`| ${head.map(() => "---").join(" | ")} |`);
      for (const r of rest) {
        lines.push(`| ${r.join(" | ")} |`);
      }
      lines.push("");
    } else if (b.content.trim()) {
      lines.push(b.content, "");
    }
  }
  return lines.join("\n").trim() + "\n";
}
