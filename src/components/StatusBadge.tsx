import { Activity, CheckCircle2, CircleDashed, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type Status = "idle" | "running" | "success" | "error";

const config: Record<
  Status,
  { label: string; className: string; Icon: typeof Activity; spin?: boolean }
> = {
  idle: {
    label: "Idle",
    className: "bg-muted text-muted-foreground border-border",
    Icon: CircleDashed,
  },
  running: {
    label: "Running",
    className: "bg-info/10 text-info border-info/30",
    Icon: Loader2,
    spin: true,
  },
  success: {
    label: "Success",
    className: "bg-success/10 text-success border-success/30",
    Icon: CheckCircle2,
  },
  error: {
    label: "Error",
    className: "bg-destructive/10 text-destructive border-destructive/30",
    Icon: XCircle,
  },
};

export const StatusBadge = ({ status }: { status: Status }) => {
  const { label, className, Icon, spin } = config[status];
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-base",
        className
      )}
    >
      <Icon className={cn("h-4 w-4", spin && "animate-spin")} />
      <span>{label}</span>
    </div>
  );
};