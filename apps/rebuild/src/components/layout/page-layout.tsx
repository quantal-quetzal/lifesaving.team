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
        "mx-auto w-full min-w-0 max-w-5xl space-y-6 self-stretch",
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
    <header className="border-b border-ink/15 pb-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-auto flex-col items-start gap-1">
          {onBack && (
            <Button
              aria-label={`Zurück zu ${backLabel}`}
              className="-ml-2 min-h-9 shrink-0 text-ink-soft"
              onClick={onBack}
              size="sm"
              variant="ghost"
            >
              <ArrowLeft aria-hidden="true" />
              {backLabel}
            </Button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight [overflow-wrap:anywhere]">
              {title}
            </h1>
            {description && (
              <p className="mt-1 text-sm font-medium text-ink-soft">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 [&>div]:max-w-full [&>div]:flex-wrap">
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
        <h2
          className="text-lg font-bold tracking-tight [overflow-wrap:anywhere]"
          id={`${id}-heading`}
        >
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
        "min-w-0 overflow-hidden rounded-xl border border-ink/15 bg-white shadow-xs",
        padded && "p-4 sm:p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}
