import { Metadata, ResolvedMetadata } from "next";

type Props = {
  params: unknown;
  searchParams: unknown;
};

export type DynamicMetadata = (
  { params, searchParams }: Props,
  parentMetadata: Promise<ResolvedMetadata>,
) => Promise<Metadata>;
