import { cn } from "@/lib/utils";
export function PageHeader({ title, subtitle, actions, className }) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-wrap items-start justify-between gap-4",
        className
      )}
    >
      <div>
        {typeof title === "string" ? (
          <h1 className="fx-page-title">{title}</h1>
        ) : (
          <h1 className="fx-page-title flex flex-wrap items-center gap-2">{title}</h1>
        )}
        {subtitle ? (
          <p className="mt-1 text-[13px] text-fx-muted">{subtitle}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
export function GlassCard({ children, className, hover = false, title, }) {
    return (<div className={cn("fx-glass fx-card p-5", hover && "fx-card", className)}>
      {title ? <div className="fx-card-title mb-3">{title}</div> : null}
      {children}
    </div>);
}
export function StatCard({ label, value, hint, }) {
    return (<GlassCard hover className="min-w-[160px]">
      <div className="fx-card-title">{label}</div>
      <div className="mt-2 font-[family-name:var(--font-brand)] text-[28px] font-bold tracking-tight text-fx-text">
        {value}
      </div>
      {hint ? <div className="mt-1 text-[12px] text-fx-muted">{hint}</div> : null}
    </GlassCard>);
}
export function EmptyState({ message }) {
    return <div className="fx-empty">{message}</div>;
}
