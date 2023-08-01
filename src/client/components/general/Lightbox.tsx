import { X } from "lucide-react";
import { FC, useEffect } from "react";
import ReactDOM from "react-dom";

type LightboxProps = {
  src: string;
  alt: string;
  open: boolean;
  onClose: () => void;
};

export const Lightbox: FC<LightboxProps> = ({ src, alt, open, onClose }) => {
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

  useEffect(() => {
    console.log({ open, portal: !!document.getElementById("portal") });
  }, [open]);

  const content = (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="relative max-w-[80%] max-h-[80%] m-4">
        <img
          src={src}
          alt={alt}
          className="object-contain"
          onClick={(e) => e.stopPropagation()}
        />
        <button
          className="absolute top-0 right-0 m-2 text-white"
          onClick={onClose}
        >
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
