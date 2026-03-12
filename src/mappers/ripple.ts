import type { InferSelectModel } from 'drizzle-orm';
import type { content, creators } from '../db/schema.js';

type CreatorRow = InferSelectModel<typeof creators>;
type ContentRow = InferSelectModel<typeof content>;

export function toRippleInfluencer(row: CreatorRow) {
  return {
    influencer_uuid: row.externalId,
    handle: row.handle,
    network: row.platform,
    subscriber_count: row.followers,
    video_impressions_last_24h: row.views1d,
    video_impressions_last_7d: row.views7d,
    interaction_ratio: Number(row.engagementRate),
    total_watch_minutes: row.watchTimeMinutes,
    audience_profile: {
      age_distribution: row.demographics.age,
      gender_distribution: row.demographics.gender,
      countries: row.demographics.top_geographies.map((g) => ({
        country: g.name,
        share: g.share,
      })),
    },
    content_vertical: row.contentCategory,
    recorded_at: row.createdAt.toISOString(),
  };
}

export function toRippleContent(row: ContentRow) {
  const interactionScore =
    row.views > 0 ? (row.likes + row.comments + row.shares) / row.views : 0;

  return {
    content_uuid: row.externalId,
    influencer_uuid: row.creatorId,
    content_link: row.url,
    network: row.platform,
    impressions: row.views,
    reactions: row.likes,
    comments_count: row.comments,
    reshares: row.shares,
    interaction_score: Number(interactionScore.toFixed(6)),
    posted_at: row.publishDate.toISOString(),
    paid_promotion: row.sponsored,
    recorded_at: row.createdAt.toISOString(),
  };
}

export function toRippleContentWithInfluencer(row: ContentRow, influencerExternalId: string) {
  return {
    ...toRippleContent(row),
    influencer_uuid: influencerExternalId,
  };
}

