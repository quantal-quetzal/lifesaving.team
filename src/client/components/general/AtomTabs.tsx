"use client";

import { Tabs } from "@/client/components/ui/Tabs";
import { atom, useAtom } from "jotai";
import { ReactNode } from "react";

const tabAtom = atom<string>();

export const AtomTabs = ({
  children,
  defaultValue,
}: {
  children: ReactNode;
  defaultValue: string;
}) => {
  const [tab, setTab] = useAtom(tabAtom);
  return (
    <Tabs
      value={tab}
      onValueChange={(tab) => {
        setTab(tab);
      }}
      defaultValue={defaultValue}
    >
      {children}
    </Tabs>
  );
};
