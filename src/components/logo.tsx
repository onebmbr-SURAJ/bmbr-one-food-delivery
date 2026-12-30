import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-primary text-base font-extrabold text-primary-foreground shadow-float">
        B
      </span>
      <span className="text-lg font-extrabold tracking-tight text-foreground">
        BMBR <span className="text-primary">ONE</span>
      </span>
    </span>
  );
}
