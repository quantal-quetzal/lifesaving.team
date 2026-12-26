import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
export function YearPicker({
  year,
  years,
  onChange,
  label = "Jahr auswählen",
}: {
  year: number;
  years: number[];
  onChange: (year: number) => void;
  label?: string;
}) {
  return (
    <Select value={String(year)} onValueChange={(v) => onChange(Number(v))}>
      <SelectTrigger aria-label={label} className="w-24">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[...new Set([...years, year])]
          .sort((a, b) => b - a)
          .map((y) => (
            <SelectItem key={y} value={String(y)}>
              {y}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );
}
