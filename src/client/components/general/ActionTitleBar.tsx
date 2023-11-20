import { ReactElement } from "react";
import { H3 } from "../typography/Typography";

export const ActionTitleBar = ({
  title,
  children,
}: {
  title?: string;
  children?: ReactElement;
}) => {
  return (
    <H3 className="first:mt-0 mt-5 inline-flex w-full flex-row items-center justify-between gap-2 md:gap-5 md:flex-row text-ellipsis">
      {title}
      <div className="">{children}</div>
    </H3>
  );
};
