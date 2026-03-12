import { Router } from 'express';
import { asc, eq, gt } from 'drizzle-orm';
import { db } from '../db/client.js';
import { content, creators } from '../db/schema.js';
import { paginationQuerySchema } from '../http/query.js';
import { toRippleContentWithInfluencer, toRippleInfluencer } from '../mappers/ripple.js';

export const rippleRouter = Router();

rippleRouter.get('/influencers', (_req, res) => {
  const parsed = paginationQuerySchema.safeParse(_req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid query params', details: parsed.error.flatten() });
  }

  const { limit, offset, since_timestamp } = parsed.data;

  return (async () => {
    const rows = await db
      .select()
      .from(creators)
      .where(since_timestamp ? gt(creators.createdAt, since_timestamp) : undefined)
      .orderBy(asc(creators.createdAt))
      .limit(limit)
      .offset(offset);

    const data = rows.map(toRippleInfluencer);
    res.json({ source: 'ripple', count: data.length, data });
  })().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
});

rippleRouter.get('/content', (_req, res) => {
  const parsed = paginationQuerySchema.safeParse(_req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid query params', details: parsed.error.flatten() });
  }

  const { limit, offset, since_timestamp } = parsed.data;

  return (async () => {
    const rows = await db
      .select({
        contentRow: content,
        influencerExternalId: creators.externalId,
      })
      .from(content)
      .innerJoin(creators, eq(content.creatorId, creators.id))
      .where(since_timestamp ? gt(content.createdAt, since_timestamp) : undefined)
      .orderBy(asc(content.createdAt))
      .limit(limit)
      .offset(offset);

    const data = rows.map((r) => toRippleContentWithInfluencer(r.contentRow, r.influencerExternalId));
    res.json({ source: 'ripple', count: data.length, data });
  })().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
});

