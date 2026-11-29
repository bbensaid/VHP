import { timeAgo } from "@/lib/wire/tag";

/**
 * "3h ago" text that is safe in server-rendered components. The server and the browser
 * compute it at different moments, so across a minute boundary the text differs and React
 * threw a hydration error (#418) on /the-wire (site sweep, 2026-11-28). The difference is
 * expected and harmless, so it is declared rather than treated as a bug.
 */
export default function TimeAgo({ iso, prefix = "" }: { iso: string | null; prefix?: string }) {
  return <span suppressHydrationWarning>{prefix}{timeAgo(iso)}</span>;
}
