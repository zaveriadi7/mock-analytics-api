import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export type Demographics = {
  age: Record<string, number>;
  gender: Record<string, number>;
  top_geographies: Array<{ code: string; name: string; share: number }>;
};

export const creators = pgTable(
  'creators',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    externalId: text('external_id').notNull().unique(),
    handle: text('handle').notNull(),
    platform: text('platform').notNull(),
    followers: integer('followers').notNull(),
    views1d: integer('views_1d').notNull(),
    views7d: integer('views_7d').notNull(),
    views30d: integer('views_30d').notNull(),
    engagementRate: numeric('engagement_rate', { precision: 6, scale: 5 }).notNull(),
    watchTimeMinutes: integer('watch_time_minutes').notNull(),
    demographics: jsonb('demographics').$type<Demographics>().notNull(),
    contentCategory: text('content_category').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('creators_created_at_idx').on(t.createdAt)]
);

export const content = pgTable(
  'content',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    externalId: text('external_id').notNull().unique(),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => creators.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    platform: text('platform').notNull(),
    views: integer('views').notNull(),
    likes: integer('likes').notNull(),
    comments: integer('comments').notNull(),
    shares: integer('shares').notNull(),
    engagementRate: numeric('engagement_rate', { precision: 6, scale: 5 }).notNull(),
    publishDate: timestamp('publish_date', { withTimezone: true }).notNull(),
    sponsored: boolean('sponsored').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('content_created_at_idx').on(t.createdAt), index('content_creator_id_idx').on(t.creatorId)]
);

