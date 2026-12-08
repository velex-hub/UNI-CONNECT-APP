import type { Post, PostType } from "@/lib/api/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const formatDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatTime = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  const h = d.getHours();
  const m = d.getMinutes();
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const monthShort = (iso: string) => MONTHS[new Date(iso).getMonth()].toUpperCase();
export const dayOfMonth = (iso: string) => String(new Date(iso).getDate()).padStart(2, "0");

export const timeAgo = (iso?: string) => {
  if (!iso) return "";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(iso);
};

export const daysLeft = (iso?: string) => {
  if (!iso) return "";
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  return `${days} day${days === 1 ? "" : "s"} left`;
};

export const formatPrice = (p: Pick<Post, "price" | "priceFrom">) =>
  p.price == null ? "" : `${p.priceFrom ? "From " : ""}KSh ${p.price.toLocaleString("en-KE")}`;

export const titleCase = (s?: string) => (s ? s[0].toUpperCase() + s.slice(1).replace(/-/g, " ") : "");

export const SECTION_LABEL: Record<PostType, string> = {
  news: "News",
  events: "Event",
  opportunities: "Opportunity",
  articles: "Article",
  listings: "Marketplace",
  "media-items": "Media",
};

/** Short line under a post title in mixed lists (Saved, My posts). */
export function postMeta(p: Post): string {
  switch (p.type) {
    case "events":
      return [formatDate(p.startsAt), p.venue].filter(Boolean).join(" · ");
    case "opportunities":
      return [p.organisation, daysLeft(p.deadline)].filter(Boolean).join(" · ");
    case "listings":
      return [formatPrice(p), p.location].filter(Boolean).join(" · ");
    case "media-items":
      return [titleCase(p.kind), p.duration].filter(Boolean).join(" · ");
    default:
      return [p.authorName, timeAgo(p.publishedAt)].filter(Boolean).join(" · ");
  }
}
