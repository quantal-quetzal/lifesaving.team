import Image from "next/image";
import { ReactNode } from "react";

export const SpecialPurposeLayout = ({
  children,
  title,
  subtitle,
}: {
  children?: ReactNode;
  title?: string;
  subtitle?: string;
}) => {
  return (
    <div className="bg-muted  w-full h-screen flex items-center justify-center">
      <div className="flex flex-row w-full h-full max-w-[1024px] max-h-[800px] md:rounded-2xl overflow-hidden shadow-lg">
        <div
          id="left"
          className="flex-1 w-full h-full hidden md:block bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] p-5" //bg-[#381c67]"
        >
          <div className="flex flex-row items-center gap-3 text-white font-bold">
            <Image
              src="/logo_plain.svg"
              alt="Logo Lifesaving Team"
              height="35"
              width="35"
            />
            Lifesaving Team
          </div>
        </div>
        <div
          id="right"
          className="flex-1 flex items-center justify-center bg-white"
        >
          <div className="w-full h-full flex flex-col gap-4 items-center py-5 px-3 text-center max-w-[500px] overflow-scroll">
            <div className="flex-grow"></div>
            {title && (
              <h3 className="text-xl md:text-2xl font-semibold tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-muted-foreground text-sm">{subtitle}</p>
            )}
            {children}
            <div className="flex-grow"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
