import { ReactElement } from "react";
import { H2 } from "../typography/Typography";

export const ActionTitleBar = ({
  title,
  children,
}: {
  title?: string;
  children?: ReactElement;
}) => {
  return (
    <H2 className="first:mt-0 mt-5 inline-flex w-full flex-row items-center justify-between gap-5 md:flex-row text-ellipsis">
      {title}
      <div className="">{children}</div>
    </H2>
  );
};
