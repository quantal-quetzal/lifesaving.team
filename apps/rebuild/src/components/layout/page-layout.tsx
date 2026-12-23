import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageLayoutProps = {
  children: ReactNode;
  className?: string;
};

export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-5xl space-y-8 self-stretch",
        className,
      )}
    >
      {children}
    </div>
  );
}

type PageHeaderProps = {
  title: string;
  description?: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNode;
};

export function PageHeader({
  title,
  description,
  onBack,
  backLabel = "Zurück",
  actions,
}: PageHeaderProps) {
  return (
    <header className="border-b-2 border-ink pb-5">
      <div className="flex min-h-16 flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          {onBack && (
            <Button
              aria-label={`Zurück zu ${backLabel}`}
              className="shrink-0"
              onClick={onBack}
              size="sm"
              variant="ghost"
            >
              <ArrowLeft aria-hidden="true" />
              {backLabel}
            </Button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-black tracking-[-0.06em]">{title}</h1>
            {description && (
              <p className="mt-1 text-sm font-medium text-ink-soft">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}

type PageSectionProps = {
  id: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function PageSection({
  id,
  title,
  actions,
  children,
  className,
}: PageSectionProps) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className={cn("space-y-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold" id={`${id}-heading`}>
          {title}
        </h2>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
      {children}
    </section>
  );
}

type ContentPanelProps = {
  children: ReactNode;
  className?: string;
  padded?: boolean;
};

export function ContentPanel({
  children,
  className,
  padded = true,
}: ContentPanelProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border-2 border-ink bg-white",
        padded && "p-5 sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}
