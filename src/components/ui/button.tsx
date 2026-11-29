import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[var(--gui-radius-s)] border border-solid font-[650] whitespace-nowrap outline-none select-none transition-[background-color,color,border-color,opacity] [transition-duration:var(--gui-motion-small)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gui-focus)] disabled:pointer-events-none disabled:border-[color:var(--gui-divider)] disabled:bg-[var(--gui-control-disabled)] disabled:text-[var(--gui-neutral-6)] disabled:opacity-100 aria-invalid:outline-2 aria-invalid:outline-[var(--gui-error)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-[color:var(--gui-ink)] bg-[var(--gui-ink)] text-[var(--gui-white)] [--control-hover-bg:var(--gui-ink-hover)] [--control-hover-text:var(--gui-white)]",
        outline:
          "border-[color:var(--gui-ink)] bg-[var(--gui-white)] text-[var(--gui-text)] [--control-hover-bg:var(--gui-paper)] aria-expanded:bg-[var(--gui-paper)]",
        secondary:
          "border-[color:var(--gui-divider)] bg-[var(--gui-surface-muted)] text-[var(--gui-text)] [--control-hover-bg:var(--gui-mint-soft)]",
        ghost:
          "border-transparent bg-transparent text-[var(--gui-text)] [--control-hover-bg:var(--gui-mint-soft)]",
        destructive:
          "border-[color:var(--gui-error)] bg-[var(--gui-error)] text-[var(--gui-white)] [--control-hover-bg:color-mix(in_srgb,var(--gui-error)_85%,var(--gui-ink))] [--control-hover-text:var(--gui-white)]",
        link: "border-transparent bg-transparent px-0 text-[var(--gui-link)] underline-offset-4 hover:underline [--control-hover-bg:transparent] [--control-hover-text:var(--gui-link)]",
      },
      size: {
        default:
          "min-h-[46px] gap-[var(--gui-space-xs)] px-4 py-2 text-[length:var(--gui-text-s)] leading-[var(--gui-leading-s)]",
        xs: "min-h-8 gap-[var(--gui-space-xxs)] rounded-[var(--gui-radius-xs)] px-[var(--gui-space-xs)] py-[var(--gui-space-xxs)] text-[length:var(--gui-text-xs)] leading-[var(--gui-leading-xs)] [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-10 gap-[var(--gui-space-xxs)] px-3.5 py-2 text-[length:var(--gui-text-xs)] leading-[var(--gui-leading-xs)] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "min-h-12 gap-[var(--gui-space-xs)] px-6 py-2 text-[length:var(--gui-text-s)] leading-[var(--gui-leading-s)]",
        icon: "size-11 p-0",
        "icon-xs": "size-8 rounded-[var(--gui-radius-xs)] p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-10 p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
