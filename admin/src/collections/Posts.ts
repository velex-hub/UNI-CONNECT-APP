import type { CollectionAfterChangeHook, CollectionConfig, Field } from 'payload'

import { campusScoped, pinToOwnUniversity, relId } from '../lib/access'
import { notifyProfile } from '../lib/push'

/*
 * The six content sections of the app. They share the same base fields and the
 * same approval flow:
 *   - posts made by admins in the dashboard are approved straight away;
 *   - posts sent by students from the app arrive as "Pending" and a campus admin
 *     approves or rejects them (Marketplace listings skip this, see Listings).
 */

export const POST_TYPES = ['news', 'events', 'opportunities', 'articles', 'listings', 'media-items'] as const
export type PostType = (typeof POST_TYPES)[number]

const opt = (...values: [string, string][]) => values.map(([value, label]) => ({ value, label }))

const statusField = (defaultValue: 'approved' | 'pending'): Field => ({
  name: 'status',
  type: 'select',
  required: true,
  defaultValue,
  options: opt(['pending', 'Pending review'], ['approved', 'Approved (live in app)'], ['rejected', 'Rejected']),
  admin: { position: 'sidebar' },
})

const baseFields = (categoryOptions?: [string, string][]): Field[] => [
  { name: 'title', type: 'text', required: true },
  {
    name: 'university',
    type: 'relationship',
    relationTo: 'universities',
    admin: {
      position: 'sidebar',
      description: 'Leave empty to show it to every university (super admins only).',
    },
  },
  ...(categoryOptions
    ? [{ name: 'category', type: 'select', options: opt(...categoryOptions) } as Field]
    : []),
  { name: 'image', type: 'upload', relationTo: 'media' },
  { name: 'summary', type: 'textarea', admin: { description: 'One or two lines shown on cards.' } },
  { name: 'body', type: 'textarea', admin: { rows: 12 } },
]

const sidebarFields = (defaultStatus: 'approved' | 'pending'): Field[] => [
  statusField(defaultStatus),
  {
    name: 'rejectionReason',
    label: 'Reason for rejecting (sent to the student)',
    type: 'textarea',
    admin: { position: 'sidebar', condition: (data) => data?.status === 'rejected' },
  },
  {
    name: 'featured',
    type: 'checkbox',
    defaultValue: false,
    admin: { position: 'sidebar', description: 'Show in the featured slider.' },
  },
  {
    name: 'publishedAt',
    label: 'Published',
    type: 'date',
    defaultValue: () => new Date().toISOString(),
    admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
  },
  {
    name: 'author',
    label: 'Posted by (student)',
    type: 'relationship',
    relationTo: 'profiles',
    admin: { position: 'sidebar', readOnly: true },
  },
  {
    name: 'authorName',
    label: 'Author name shown in app',
    type: 'text',
    admin: { position: 'sidebar' },
  },
]

const STATUS_MESSAGES: Record<string, (title: string, reason?: string) => { title: string; body: string }> = {
  approved: (title) => ({ title: 'Your post is live 🎉', body: `"${title}" was approved.` }),
  rejected: (title, reason) => ({
    title: 'Your post was not approved',
    body: reason ? `"${title}": ${reason}` : `"${title}" was not approved.`,
  }),
}

/** Tells the student when an admin approves or rejects their post. */
const notifyAuthorOnReview: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req, collection }) => {
  if (operation !== 'update' || doc.status === previousDoc?.status) return doc
  const message = STATUS_MESSAGES[doc.status as string]
  const authorId = relId(doc.author)
  if (message && authorId) {
    const { title, body } = message(doc.title, doc.rejectionReason ?? undefined)
    // Don't block the dashboard save on the push service.
    notifyProfile(req.payload, authorId, { title, body, data: { type: collection.slug, id: String(doc.id) } }).catch(
      (e) => req.payload.logger.warn(`Push failed: ${String(e)}`),
    )
  }
  return doc
}

type PostCollectionOptions = {
  slug: PostType
  singular: string
  plural: string
  categories?: [string, string][]
  fields?: Field[]
  defaultSort?: string
  defaultStatus?: 'approved' | 'pending'
  extraColumns?: string[]
}

function postCollection(o: PostCollectionOptions): CollectionConfig {
  return {
    slug: o.slug,
    labels: { singular: o.singular, plural: o.plural },
    admin: {
      group: 'Content',
      useAsTitle: 'title',
      defaultColumns: ['title', 'status', 'university', ...(o.extraColumns ?? []), 'publishedAt'],
      listSearchableFields: ['title', 'summary'],
    },
    access: {
      read: campusScoped(),
      create: ({ req }) => Boolean(req.user),
      update: campusScoped(),
      delete: campusScoped(),
    },
    defaultSort: o.defaultSort ?? '-publishedAt',
    hooks: {
      beforeChange: [pinToOwnUniversity],
      afterChange: [notifyAuthorOnReview],
    },
    fields: [...baseFields(o.categories), ...(o.fields ?? []), ...sidebarFields(o.defaultStatus ?? 'approved')],
  }
}

export const News = postCollection({
  slug: 'news',
  singular: 'News story',
  plural: 'News',
  categories: [
    ['campus', 'Campus'],
    ['education', 'Education'],
    ['sports', 'Sports'],
    ['politics', 'Politics'],
    ['tech', 'Tech'],
    ['entertainment', 'Entertainment'],
    ['other', 'Other'],
  ],
  extraColumns: ['category'],
})

export const Events = postCollection({
  slug: 'events',
  singular: 'Event',
  plural: 'Events',
  defaultSort: 'startsAt',
  categories: [
    ['technology', 'Technology'],
    ['sports', 'Sports'],
    ['culture', 'Culture'],
    ['academic', 'Academic'],
    ['career', 'Career'],
    ['social', 'Social'],
    ['other', 'Other'],
  ],
  extraColumns: ['startsAt'],
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'startsAt', label: 'Starts', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'endsAt', label: 'Ends', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
    { name: 'venue', type: 'text' },
    { name: 'registerUrl', label: 'Registration link', type: 'text' },
  ],
})

export const Opportunities = postCollection({
  slug: 'opportunities',
  singular: 'Opportunity',
  plural: 'Opportunities',
  extraColumns: ['kind', 'deadline'],
  fields: [
    {
      name: 'kind',
      label: 'Type',
      type: 'select',
      required: true,
      options: opt(['scholarship', 'Scholarship'], ['internship', 'Internship'], ['job', 'Job'], ['other', 'Other']),
    },
    { name: 'organisation', type: 'text' },
    { name: 'organisationLogo', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'deadline', type: 'date' },
        { name: 'amount', type: 'text', admin: { description: 'For example "KSh 50,000" or "Fully funded".' } },
        { name: 'winners', label: 'Number of awards / openings', type: 'number' },
      ],
    },
    { name: 'location', type: 'text' },
    { name: 'applyUrl', label: 'Application link', type: 'text' },
  ],
})

export const Articles = postCollection({
  slug: 'articles',
  singular: 'Article',
  plural: 'Articles',
  categories: [
    ['news', 'News'],
    ['opinion', 'Opinion'],
    ['arts', 'Arts & Entertainment'],
    ['sports', 'Sports'],
    ['science', 'Science'],
    ['lifestyle', 'Lifestyle'],
  ],
  extraColumns: ['category'],
  fields: [
    {
      name: 'authorYear',
      label: 'Author year / course',
      type: 'text',
      admin: { description: 'Shown in the byline, e.g. "2nd year, Journalism".' },
    },
  ],
})

/**
 * Marketplace listings go live immediately. Students can report a listing;
 * after 3 reports it is hidden ("pending") until an admin reviews it.
 */
export const Listings = postCollection({
  slug: 'listings',
  singular: 'Marketplace listing',
  plural: 'Marketplace',
  extraColumns: ['kind', 'price', 'reportCount'],
  fields: [
    {
      name: 'kind',
      label: 'Type',
      type: 'select',
      required: true,
      options: opt(['product', 'Product'], ['service', 'Service'], ['business', 'Business']),
    },
    {
      type: 'row',
      fields: [
        { name: 'price', label: 'Price (KSh)', type: 'number', min: 0 },
        { name: 'priceFrom', label: 'Show as "From KSh …"', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'location', type: 'text' },
    { name: 'contactPhone', label: 'Seller phone', type: 'text' },
    { name: 'whatsapp', label: 'Phone has WhatsApp', type: 'checkbox', defaultValue: true },
    {
      name: 'reportCount',
      label: 'Reports',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
})

export const MediaItems = postCollection({
  slug: 'media-items',
  singular: 'Media item',
  plural: 'Media',
  extraColumns: ['kind', 'platform'],
  fields: [
    {
      name: 'kind',
      label: 'Type',
      type: 'select',
      required: true,
      options: opt(['video', 'Video'], ['podcast', 'Podcast'], ['story', 'Campus story']),
    },
    {
      name: 'url',
      label: 'Link (YouTube, TikTok, Spotify…)',
      type: 'text',
      required: true,
    },
    {
      name: 'platform',
      type: 'select',
      options: opt(['youtube', 'YouTube'], ['tiktok', 'TikTok'], ['spotify', 'Spotify'], ['other', 'Other']),
    },
    { name: 'duration', type: 'text', admin: { description: 'For example 12:45 or 32 min.' } },
  ],
})

export const PostCollections = [News, Events, Opportunities, Articles, Listings, MediaItems]
