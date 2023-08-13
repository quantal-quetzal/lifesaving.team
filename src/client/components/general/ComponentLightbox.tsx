import { X } from "lucide-react";
import { FC, ReactNode, useEffect } from "react";
import ReactDOM from "react-dom";

type LightboxProps = {
  children: ReactNode;
  dimensions?: {
    width: number;
    height: number;
  };
  open: boolean;
  onClose: () => void;
};

export const ComponentLightbox: FC<LightboxProps> = ({
  children,
  open,
  dimensions,
  onClose,
}) => {
  // Close on escape key press
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEsc);

    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  const content = (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        style={{
          width: dimensions?.width,
          height: dimensions?.height,
          maxWidth: "80%",
          maxHeight: "80%",
        }}
        className="relative max-w-[80%] max-h-[80%] m-4"
      >
        {children}
        <button className="absolute top-0 right-0 m-2" onClick={onClose}>
          <X size={24} />
        </button>
      </div>
    </div>
  );

  // Check if open and portal element exist
  if (!open || !document.getElementById("portal")) {
    return null;
  }

  // Create a portal that will render the content on top of everything else
  return ReactDOM.createPortal(
    content,
    document.getElementById("portal") as Element
  );
};
