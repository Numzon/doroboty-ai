import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "group/badge inline-flex min-h-6 w-fit shrink-0 items-center justify-center gap-[var(--gui-space-xxs)] overflow-hidden rounded-[var(--gui-radius-xs)] border border-solid border-transparent px-2 py-0.5 text-[length:var(--gui-text-xs)] leading-[1.3] font-bold whitespace-nowrap outline-none transition-[background-color,color] [transition-duration:var(--gui-motion-small)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gui-focus)] aria-invalid:outline-2 aria-invalid:outline-[var(--gui-error)] [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-[var(--gui-ink)] text-[var(--gui-white)] [a]:hover:bg-[var(--gui-ink-hover)]",
        secondary:
          "border-[color:var(--gui-divider)] bg-[var(--gui-mint-soft)] text-[var(--gui-forest)] [a]:hover:bg-[var(--gui-mint)]",
        destructive:
          "bg-[var(--gui-error-transparent)] text-[var(--gui-error)] [a]:hover:bg-[var(--gui-error)] [a]:hover:text-[var(--gui-white)]",
        outline:
          "border-[color:var(--gui-divider)] bg-[var(--gui-sage)] text-[var(--gui-text)] [a]:hover:bg-[var(--gui-paper)]",
        ghost:
          "text-[var(--gui-text-muted-accessible)] hover:bg-[var(--gui-surface-muted)] hover:text-[var(--gui-text)]",
        employer: "border-[color:var(--gui-divider)] bg-[var(--gui-sage)] text-[var(--gui-ink)]",
        category:
          "border-[color:var(--gui-divider)] bg-[var(--gui-mint-soft)] text-[var(--gui-forest)]",
        link: "text-[var(--gui-link)] underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
