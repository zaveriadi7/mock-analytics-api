import { Router } from 'express';
import { asc, eq, gt } from 'drizzle-orm';
import { db } from '../db/client.js';
import { content, creators } from '../db/schema.js';
import { paginationQuerySchema } from '../http/query.js';
import { toTubularCreator, toTubularVideoWithCreator } from '../mappers/tubular.js';

export const tubularRouter = Router();

tubularRouter.get('/creators', (_req, res) => {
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

    const data = rows.map(toTubularCreator);
    res.json({ source: 'tubular', count: data.length, data });
  })().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
});

tubularRouter.get('/videos', (_req, res) => {
  const parsed = paginationQuerySchema.safeParse(_req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid query params', details: parsed.error.flatten() });
  }

  const { limit, offset, since_timestamp } = parsed.data;

  return (async () => {
    const rows = await db
      .select({
        contentRow: content,
        creatorExternalId: creators.externalId,
      })
      .from(content)
      .innerJoin(creators, eq(content.creatorId, creators.id))
      .where(since_timestamp ? gt(content.createdAt, since_timestamp) : undefined)
      .orderBy(asc(content.createdAt))
      .limit(limit)
      .offset(offset);

    const data = rows.map((r) => toTubularVideoWithCreator(r.contentRow, r.creatorExternalId));
    res.json({ source: 'tubular', count: data.length, data });
  })().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
});

