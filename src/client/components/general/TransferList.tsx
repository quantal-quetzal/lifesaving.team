import { ChevronLeft, ChevronRight } from "lucide-react";
import React, { ReactNode } from "react";
import { IconButton } from "../ui/Button";
import { FormLabel } from "../ui/Form";

interface TransferListProps {
  labelLeft: string;
  labelRight: string;
  items: { key: string; label: ReactNode }[];
  selectedItemKeys: string[];
  onSelectionChanged: (selectedItemKeys: string[]) => void;
}

const TransferList: React.FC<TransferListProps> = ({
  labelLeft,
  labelRight,
  items,
  selectedItemKeys,
  onSelectionChanged,
}) => {
  const leftItems = items.filter(
    (item) => !selectedItemKeys.includes(item.key),
  );
  const rightItems = items.filter((item) =>
    selectedItemKeys.includes(item.key),
  );

  const moveItem = (key: string, toRight: boolean) => {
    onSelectionChanged(
      toRight
        ? [...selectedItemKeys, key]
        : selectedItemKeys.filter((k) => k !== key),
    );
  };

  return (
    <div className="flex space-x-4">
      <div className="flex-1">
        <FormLabel>{labelLeft}</FormLabel>
        <ul className="border p-2 h-60 overflow-y-auto">
          {leftItems.length === 0 && (
            <li
              key={"_none"}
              className="flex items-center gap-2 py-2 border-b last-of-type:border-b-0"
            >
              <span className="flex-1 text-sm italic">alle ausgewählt</span>
            </li>
          )}
          {leftItems.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-2 py-2 border-b last-of-type:border-b-0"
            >
              <span className="flex-1 text-sm">{item.label}</span>
              <IconButton
                icon={ChevronRight}
                onMouseDown={() => moveItem(item.key, true)}
                title={"select"}
                variant={"outline"}
                size={"xxs"}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1">
        <FormLabel>{labelRight}</FormLabel>
        <ul className="border p-2 h-60 overflow-y-auto">
          {rightItems.length === 0 && (
            <li
              key={"_none"}
              className="flex items-center gap-2 py-2 border-b last-of-type:border-b-0"
            >
              <span className="flex-1 text-sm italic">
                noch keine ausgewählt
              </span>
            </li>
          )}
          {rightItems.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-2 py-2 border-b last-of-type:border-b-0"
            >
              <IconButton
                icon={ChevronLeft}
                onMouseDown={() => moveItem(item.key, false)}
                title={"deselect"}
                variant={"outline"}
                size={"xxs"}
              />
              <span className="flex-1 text-sm">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TransferList;
