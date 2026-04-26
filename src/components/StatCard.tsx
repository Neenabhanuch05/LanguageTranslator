import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string;
  Icon: LucideIcon;
  accent?: "primary" | "accent" | "info";
}

export const StatCard = ({ label, value, Icon, accent = "primary" }: Props) => {
  const accentClass = {
    primary: "text-primary bg-primary/10",
    accent: "text-accent bg-accent/10",
    info: "text-info bg-info/10",
  }[accent];

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card p-3 transition-base hover:shadow-elegant">
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-md", accentClass)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="truncate font-mono-code text-base font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
};