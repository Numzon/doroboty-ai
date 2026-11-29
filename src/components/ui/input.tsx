import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "min-h-12 w-full min-w-0 rounded-[var(--gui-radius-s)] border border-[var(--gui-control-border)] bg-[var(--gui-control)] px-3 py-2 text-[length:var(--gui-text-s)] leading-[var(--gui-leading-s)] text-[var(--gui-text)] outline-none transition-[background-color,color] [transition-duration:var(--gui-motion-small)] file:inline-flex file:border-0 file:bg-transparent file:font-medium file:text-[var(--gui-text)] placeholder:text-[var(--gui-text-muted-accessible)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gui-focus)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-[var(--gui-divider)] disabled:bg-[var(--gui-control-disabled)] disabled:text-[var(--gui-neutral-6)] aria-invalid:border-[var(--gui-error)] aria-invalid:bg-[var(--gui-error-transparent)] read-only:bg-[var(--gui-control-readonly)] read-only:text-[var(--gui-neutral-8)]",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
