import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  body: ReactNode;
  art?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, body, art, action }: EmptyStateProps) {
  return (
    <section className="card mx-auto flex max-w-lg flex-col items-center px-6 py-10 text-center shadow-[var(--shadow-hard)]">
      {art && <div className="mb-4 w-40">{art}</div>}
      <h2 className="label-type text-4xl">{title}</h2>
      <div className="mt-3 max-w-sm text-ink-2">{body}</div>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </section>
  );
}
