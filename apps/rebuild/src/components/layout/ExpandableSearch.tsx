import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SearchInputProps = {
  id: string;
  label?: string;
  value: string;
  onValueChange: (value: string) => void;
  autoFocus?: boolean;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
};

export function SearchInput({
  id,
  label,
  value,
  onValueChange,
  autoFocus = false,
  className,
  placeholder,
  disabled,
}: SearchInputProps) {
  return (
    <Input
      id={id}
      disabled={disabled}
      aria-label={label}
      autoComplete="off"
      autoFocus={autoFocus}
      className={className}
      onChange={(event) => onValueChange(event.target.value)}
      placeholder={placeholder}
      type="search"
      value={value}
    />
  );
}

type ExpandableSearchProps = {
  id: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
};

export function ExpandableSearch({
  id,
  label,
  value,
  onValueChange,
  placeholder = "Suchen",
}: ExpandableSearchProps) {
  const [expanded, setExpanded] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const wasExpanded = useRef(false);

  useEffect(() => {
    if (!expanded && wasExpanded.current) searchButtonRef.current?.focus();
    wasExpanded.current = expanded;
  }, [expanded]);

  if (!expanded) {
    return (
      <Button
        aria-expanded={false}
        aria-label={label}
        ref={searchButtonRef}
        size="icon"
        variant="outline"
        onClick={() => setExpanded(true)}
      >
        <Search aria-hidden="true" />
      </Button>
    );
  }

  return (
    <div
      className="flex min-w-0 items-center gap-1"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          onValueChange("");
          setExpanded(false);
        }
      }}
    >
      <SearchInput
        id={id}
        label={label}
        autoFocus
        className="h-10 w-48 sm:w-56"
        placeholder={placeholder}
        value={value}
        onValueChange={onValueChange}
      />
      <Button
        aria-label="Suche schließen"
        size="icon"
        variant="outline"
        onClick={() => {
          setExpanded(false);
          onValueChange("");
        }}
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  );
}
