import type { InferSelectModel } from 'drizzle-orm';
import type { content, creators } from '../db/schema.js';

type CreatorRow = InferSelectModel<typeof creators>;
type ContentRow = InferSelectModel<typeof content>;

export function toTubularCreator(row: CreatorRow) {
  return {
    creator_id: row.externalId,
    creator_handle: row.handle,
    platform: row.platform,
    followers: row.followers,
    views_1d: row.views1d,
    views_7d: row.views7d,
    views_30d: row.views30d,
    engagement_rate: Number(row.engagementRate),
    watch_time_minutes: row.watchTimeMinutes,
    audience_demographics: {
      age: row.demographics.age,
      gender: row.demographics.gender,
      top_geographies: row.demographics.top_geographies.map((g) => ({
        code: g.code,
        share: g.share,
      })),
    },
    content_category: row.contentCategory,
    timestamp: row.createdAt.toISOString(),
  };
}

export function toTubularVideo(row: ContentRow) {
  return {
    video_id: row.externalId,
    creator_id: row.creatorId,
    video_url: row.url,
    platform: row.platform,
    views: row.views,
    likes: row.likes,
    comments: row.comments,
    shares: row.shares,
    engagement_rate: Number(row.engagementRate),
    publish_date: row.publishDate.toISOString(),
    sponsored: row.sponsored,
    timestamp: row.createdAt.toISOString(),
  };
}

export function toTubularVideoWithCreator(row: ContentRow, creatorExternalId: string) {
  return {
    ...toTubularVideo(row),
    creator_id: creatorExternalId,
  };
}

