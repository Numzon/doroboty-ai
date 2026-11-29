"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-[var(--gui-radius-xs)] border border-[var(--gui-control-border)] bg-[var(--gui-white)] text-[var(--gui-white)] outline-none transition-colors [transition-duration:var(--gui-motion-small)] hover:bg-[var(--gui-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gui-focus)] data-checked:border-[var(--gui-ink)] data-checked:bg-[var(--gui-ink)] disabled:pointer-events-none disabled:border-[var(--gui-divider)] disabled:bg-[var(--gui-control-disabled)] disabled:text-[var(--gui-neutral-6)]",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex size-[var(--gui-text-m)] items-center justify-center">
        <Check aria-hidden="true" className="size-4" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
