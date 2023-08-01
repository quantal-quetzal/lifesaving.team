import { JSXElementConstructor, ReactElement } from "react";
import { H4 } from "../typography/Typography";

export const DiagramContainer = ({
  title,
  children,
}: {
  title: string;
  children: ReactElement<any, string | JSXElementConstructor<any>>;
}) => {
  return (
    <div className="flex flex-col gap-1">
      <H4>{title}</H4>
      {children}
    </div>
  );
};
