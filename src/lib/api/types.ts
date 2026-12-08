/** Shapes returned by the dashboard API (must match admin/src/endpoints/mobile.ts). */

export type University = {
  id: string;
  name: string;
  shortName: string;
  city?: string | null;
  logoUrl?: string | null;
};

export type PostType = "news" | "events" | "opportunities" | "articles" | "listings" | "media-items";

export type PostStatus = "pending" | "approved" | "rejected";

/** One flat shape for every section; fields that don't apply are absent. */
export type Post = {
  id: string;
  type: PostType;
  title: string;
  summary?: string;
  body?: string;
  imageUrl?: string | null;
  category?: string;
  university?: University | null;
  authorName?: string | null;
  featured?: boolean;
  publishedAt?: string;
  status?: PostStatus;
  rejectionReason?: string | null;
  // Events
  startsAt?: string;
  endsAt?: string;
  venue?: string;
  registerUrl?: string;
  // Opportunities, Marketplace, Media
  kind?: string;
  organisation?: string;
  organisationLogoUrl?: string | null;
  deadline?: string;
  amount?: string;
  winners?: number;
  location?: string;
  applyUrl?: string;
  price?: number;
  priceFrom?: boolean;
  contactPhone?: string;
  whatsapp?: boolean;
  url?: string;
  platform?: string;
  duration?: string;
  authorYear?: string;
};

export type ContentQuery = {
  /** University id, or "all" for every campus. */
  university?: string;
  category?: string;
  kind?: string;
  q?: string;
  featured?: boolean;
};

export type Me = { id: string; name: string; university: University | null };

export type SocialLink = { platform: string; handle: string; url: string };

export type NewPost = {
  type: PostType;
  title: string;
  imageId?: string;
} & Partial<Record<string, string | number | boolean>>;

export type ReportReason = "scam" | "prohibited" | "offensive" | "wrong" | "other";
