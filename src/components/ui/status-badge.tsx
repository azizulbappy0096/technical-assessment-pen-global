const tones = {
  success: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  warning: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  danger: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
  accent: "bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-200",
  neutral: "bg-muted text-foreground",
};

const statusTones: Record<string, keyof typeof tones> = { Overdue: "danger", Open: "success" };

export function StatusBadge({ children }: { children: string }) {
  const label = /^[A-Z]+$/.test(children)
    ? children[0] + children.slice(1).toLowerCase()
    : children;
  return (
    <span
      className={`inline-flex w-fit rounded px-2 py-1 text-xs font-semibold ${tones[statusTones[label] ?? "neutral"]}`}
    >
      {label}
    </span>
  );
}
