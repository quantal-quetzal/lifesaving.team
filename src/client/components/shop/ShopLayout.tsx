import { ReactNode } from "react";
import { Section } from "./Section";
import { ShopNav } from "./ShopNav";

export const ShopLayout = ({
  children,
  title,
}: {
  children: ReactNode;
  title: string | ReactNode;
}) => {
  return (
    <div className="w-full flex flex-col items-center">
      <Section>
        <ShopNav />
      </Section>
      <Section>
        <h2 className="text-2xl font-semibold px-1 py-5">{title}</h2>
      </Section>
      {children}
      <Section>
        <div className="p-5 w-full flex flex-row justify-center text-xs">
          <span className="">© Felix Gehring, 2023</span>
        </div>
      </Section>
    </div>
  );
};
