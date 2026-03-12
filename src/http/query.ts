import { z } from 'zod';
import { env } from '../env.js';

const isoDateSchema = z
  .string()
  .datetime({ offset: true })
  .transform((s) => new Date(s));

export const paginationQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .positive()
    .default(env.DEFAULT_LIMIT)
    .transform((v) => Math.min(v, env.MAX_LIMIT)),
  offset: z.coerce.number().int().min(0).default(0),
  since_timestamp: isoDateSchema.optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

