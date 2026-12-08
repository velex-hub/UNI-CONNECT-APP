/**
 * Single entry point for all Campus Connect data.
 *
 * - With EXPO_PUBLIC_API_URL set, data comes from the dashboard's API
 *   (`/api/mobile/*`, signed-in calls carry the user's Clerk token).
 * - Without it, the app runs on built-in sample data (demo mode).
 *
 * Screens never call fetch directly, only these functions (via hooks).
 */
import Constants from "expo-constants";
import * as Device from "expo-device";
import { Platform } from "react-native";

import { resolveDevApiUrl } from "./resolve-dev-api-url";
import * as sample from "./sample-data";
import type { ContentQuery, Me, NewPost, Post, PostType, ReportReason, SocialLink, University } from "./types";

const API_URL = resolveDevApiUrl(process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, ""), {
  isAndroidEmulator: Platform.OS === "android" && !Device.isDevice,
  devServerHostUri: Constants.expoConfig?.hostUri,
});

export const isDemoMode = !API_URL;

/** Returns a Clerk session token, or null when signed out / in demo mode. */
export type TokenGetter = () => Promise<string | null>;

async function request<T>(path: string, init: RequestInit & { getToken?: TokenGetter } = {}): Promise<T> {
  const { getToken, headers, ...rest } = init;
  const token = getToken ? await getToken() : null;
  const isForm = rest.body instanceof FormData;
  const res = await fetch(`${API_URL}/api/mobile${path}`, {
    ...rest,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Something went wrong (${res.status}). Please try again.`);
  }
  return (await res.json()) as T;
}

const delay = <T>(value: T): Promise<T> => new Promise((r) => setTimeout(() => r(value), 150));

// ── Demo-mode helpers ───────────────────────────────────────────────────────

const demoMyPosts: Post[] = [];

function sampleQuery(type: PostType, q: ContentQuery): Post[] {
  const search = q.q?.trim().toLowerCase();
  const list = sample.samplePosts.filter(
    (p) =>
      p.type === type &&
      (!q.university || q.university === "all" || !p.university || p.university.id === q.university) &&
      (!q.category || p.category === q.category) &&
      (!q.kind || p.kind === q.kind) &&
      (!q.featured || p.featured) &&
      (!search || `${p.title} ${p.summary ?? ""}`.toLowerCase().includes(search)),
  );
  if (type === "events") return list.sort((a, b) => (a.startsAt ?? "").localeCompare(b.startsAt ?? ""));
  if (type === "opportunities") return list.sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""));
  return list;
}

// ── Public content ──────────────────────────────────────────────────────────

export function getUniversities(): Promise<University[]> {
  return API_URL ? request("/universities") : delay(sample.sampleUniversities);
}

export function getSocialLinks(): Promise<SocialLink[]> {
  return API_URL ? request("/social-links") : delay(sample.sampleSocialLinks);
}

export function getPosts(type: PostType, query: ContentQuery = {}): Promise<Post[]> {
  if (!API_URL) return delay(sampleQuery(type, query));
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== "" && v !== false) params.set(k, v === true ? "1" : String(v));
  }
  const qs = params.toString();
  return request(`/content/${type}${qs ? `?${qs}` : ""}`);
}

export function getPost(type: PostType, id: string): Promise<Post> {
  if (!API_URL) {
    const found = [...sample.samplePosts, ...demoMyPosts].find((p) => p.type === type && p.id === id);
    return found ? delay(found) : Promise.reject(new Error("This post is no longer available."));
  }
  return request(`/content/${type}/${encodeURIComponent(id)}`);
}

// ── Signed-in ───────────────────────────────────────────────────────────────

let demoMe: Me = { id: "demo", name: "Demo Student", university: null };

export function getMe(getToken: TokenGetter): Promise<Me> {
  return API_URL ? request("/me", { getToken }) : delay(demoMe);
}

export function updateMe(getToken: TokenGetter, update: { name?: string; universityId?: string | null }): Promise<Me> {
  if (!API_URL) {
    const university =
      update.universityId === undefined
        ? demoMe.university
        : (sample.sampleUniversities.find((u) => u.id === update.universityId) ?? null);
    demoMe = { ...demoMe, ...(update.name ? { name: update.name } : {}), university };
    return delay(demoMe);
  }
  return request("/me", { method: "PATCH", body: JSON.stringify(update), getToken });
}

/** Uploads a photo picked on the phone; returns its id for createPost. */
export async function uploadImage(
  getToken: TokenGetter,
  image: { uri: string; mimeType?: string | null; fileName?: string | null },
): Promise<{ id: string; url: string | null }> {
  if (!API_URL) return delay({ id: `demo-${Date.now()}`, url: image.uri });
  const form = new FormData();
  form.append("file", {
    uri: image.uri,
    name: image.fileName ?? "photo.jpg",
    type: image.mimeType ?? "image/jpeg",
  } as unknown as Blob);
  return request("/upload", { method: "POST", body: form, getToken });
}

export async function createPost(getToken: TokenGetter, post: NewPost, localImageUri?: string): Promise<Post> {
  if (!API_URL) {
    const created: Post = {
      ...(post as unknown as Post),
      id: `mine-${Date.now()}`,
      imageUrl: localImageUri ?? null,
      university: demoMe.university,
      authorName: demoMe.name,
      publishedAt: new Date().toISOString(),
      status: post.type === "listings" ? "approved" : "pending",
    };
    demoMyPosts.unshift(created);
    return delay(created);
  }
  return request("/posts", { method: "POST", body: JSON.stringify(post), getToken });
}

export function getMyPosts(getToken: TokenGetter): Promise<Post[]> {
  return API_URL ? request("/my-posts", { getToken }) : delay([...demoMyPosts]);
}

export function reportListing(
  getToken: TokenGetter,
  report: { listingId: string; reason: ReportReason; details?: string },
): Promise<{ ok: true }> {
  return API_URL
    ? request("/reports", { method: "POST", body: JSON.stringify(report), getToken })
    : delay({ ok: true as const });
}

export function registerPushToken(getToken: TokenGetter, token: string): Promise<{ ok: true }> {
  return API_URL
    ? request("/push-token", { method: "POST", body: JSON.stringify({ token }), getToken })
    : delay({ ok: true as const });
}
