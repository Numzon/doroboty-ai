import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-28 w-full rounded-[var(--gui-radius-s)] border border-[var(--gui-control-border)] bg-[var(--gui-control)] px-3 py-2 text-[length:var(--gui-text-s)] leading-[var(--gui-leading-s)] text-[var(--gui-text)] outline-none transition-[background-color,color] [transition-duration:var(--gui-motion-small)] placeholder:text-[var(--gui-text-muted-accessible)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gui-focus)] disabled:cursor-not-allowed disabled:border-[var(--gui-divider)] disabled:bg-[var(--gui-control-disabled)] disabled:text-[var(--gui-neutral-6)] aria-invalid:border-[var(--gui-error)] aria-invalid:bg-[var(--gui-error-transparent)] read-only:bg-[var(--gui-control-readonly)] read-only:text-[var(--gui-neutral-8)]",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
