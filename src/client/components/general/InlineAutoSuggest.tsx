import { api } from "@/utils/api";
import { useEffect, useRef, useState } from "react";
import { Textarea } from "../shadcn/Textarea";

const InlineAutoSuggest = ({
  input = "",
  onInputChange,
  disabled,
}: {
  input?: string;
  onInputChange: (val: string) => void;
  disabled?: boolean;
}) => {
  const [suggestion, setSuggestion] = useState("");
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const suggestionRef = useRef<HTMLTextAreaElement>(null);

  const [texts, setTexts] = useState<string[]>([]);

  const { mutateAsync: autoSuggest } = api.plan.autoSuggestion.useMutation();

  // Whenever input changes, clear suggestion immediately
  useEffect(() => {
    setSuggestion("");
  }, [input]);

  useEffect(() => {
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    setTypingTimeout(
      setTimeout(async () => {
        try {
          const newTexts = [...texts, input];
          const suggestions = await autoSuggest({ texts: [input] });
          setTexts(newTexts);
          setSuggestion(suggestions);
        } catch (error) {
          // Handle or log error
          console.error(error);
        }
      }, 1000)
    );
  }, [input, autoSuggest]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    onInputChange(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // If caret is at the end of the input and right arrow key is pressed
    if (
      e.key === "ArrowRight" &&
      e.currentTarget.selectionStart === input.length
    ) {
      // Append suggestion to input and move caret to the end
      e.preventDefault();
      onInputChange(input + suggestion);
      if (inputRef.current) {
        inputRef.current.selectionEnd = (input + suggestion).length;
      }
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (suggestionRef.current) {
      suggestionRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  return (
    <div id="container" className="relative grid grid-cols-1">
      <Textarea
        ref={inputRef}
        className="h-full w-full bg-transparent z-10 col-start-1 row-start-1"
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        disabled={disabled}
      />
      {/* <Textarea
        ref={suggestionRef}
        className="w-full h-full z-0 text-gray-500 col-start-1 row-start-1"
        value={input + suggestion}
        disabled
      /> */}
    </div>
  );
};

export default InlineAutoSuggest;
