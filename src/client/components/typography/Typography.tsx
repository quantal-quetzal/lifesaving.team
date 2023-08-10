/* eslint-disable react-refresh/only-export-components */
import { zw } from "../../utils/zw";

export const H1 = zw.h1`text-[#381c67] dark:text-white scroll-m-20 text-3xl md:text-4xl font-extrabold tracking-tight lg:text-5xl`;
export const H2 = zw.h2`text-[#381c67] dark:text-white scroll-m-20 border-b pb-2 text-2xl md:text-3xl font-semibold tracking-tight transition-colors first:mt-0`;
export const H3 = zw.h3`text-[#381c67] dark:text-white scroll-m-20 text-xl md:text-2xl font-semibold tracking-tight`;
export const H4 = zw.h4`text-[#381c67] dark:text-white scroll-m-20 text-lg md:text-xl font-semibold tracking-tight`;
export const H5 = zw.h5`text-[#381c67] dark:text-white scroll-m-20 text-md md:text-lg font-semibold tracking-tight`;
export const H6 = zw.h6`text-[#381c67] dark:text-white scroll-m-20 text-base font-semibold tracking-tight`;
export const Paragraph = zw.p`leading-7 [&:not(:first-child)]:mt-6`;
export const Blockquote = zw.blockquote`mt-6 border-l-2 pl-6 italic`;
export const A = zw.a`font-medium text-primary underline underline-offset-4`;

export const Table = zw.table`w-full`;
export const THEAD = zw.thead``;
export const TBODY = zw.tbody``;
export const TR = zw.table`m-0 border-t p-0 even:bg-muted`;
export const TH = zw.table`border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right`;
export const TD = zw.td`border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right`;

export const UL = zw.ul`my-6 ml-6 list-disc [&>li]:mt-2`;
export const LI = zw.li``;

export const InlineCode = zw.code`relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold`;
