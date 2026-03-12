import { faker } from '@faker-js/faker';
import { db, sql } from '../db/client.js';
import { content, creators, type Demographics } from '../db/schema.js';

const PLATFORMS = ['youtube', 'instagram', 'tiktok', 'twitch'] as const;
const CATEGORIES = [
  'technology',
  'gaming',
  'lifestyle',
  'beauty',
  'fitness',
  'finance',
  'food',
  'travel',
] as const;

const GEO = [
  { code: 'US', name: 'USA' },
  { code: 'IN', name: 'India' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'UK' },
  { code: 'AU', name: 'Australia' },
] as const;

function normalizedShares(n: number): number[] {
  const raw = Array.from({ length: n }, () => faker.number.float({ min: 0.05, max: 1 }));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => v / sum);
}

function demographics(): Demographics {
  const ageShares = normalizedShares(4);
  const genderShares = normalizedShares(3);
  const geoShares = normalizedShares(3);

  return {
    age: {
      '18-24': Number(ageShares[0].toFixed(4)),
      '25-34': Number(ageShares[1].toFixed(4)),
      '35-44': Number(ageShares[2].toFixed(4)),
      '45+': Number(ageShares[3].toFixed(4)),
    },
    gender: {
      female: Number(genderShares[0].toFixed(4)),
      male: Number(genderShares[1].toFixed(4)),
      other: Number(genderShares[2].toFixed(4)),
    },
    top_geographies: faker.helpers
      .arrayElements(GEO, 3)
      .map((g, idx) => ({ ...g, share: Number(geoShares[idx].toFixed(4)) })),
  };
}

function creatorExternalId(): string {
  const prefix = faker.helpers.arrayElement(['tub', 'rip']);
  return `${prefix}_${faker.string.numeric({ length: 8 })}`;
}

function contentExternalId(): string {
  const prefix = faker.helpers.arrayElement(['vid', 'cnt']);
  return `${prefix}_${faker.string.numeric({ length: 10 })}`;
}

async function main() {
  faker.seed(42);

  const now = new Date();
  const start = new Date(now.getTime() - 48 * 60 * 60 * 1000); // 48h back

  const creatorRows = Array.from({ length: 100 }, (_v, i) => {
    const platform = faker.helpers.arrayElement(PLATFORMS);
    const followers = faker.number.int({ min: 1_000, max: 10_000_000 });
    const views1d = faker.number.int({ min: 10_000, max: 5_000_000 });
    const views7d = views1d * faker.number.int({ min: 3, max: 10 });
    const views30d = views7d * faker.number.int({ min: 3, max: 6 });
    const engagement = faker.number.float({ min: 0.005, max: 0.25, fractionDigits: 5 });

    return {
      externalId: creatorExternalId(),
      handle: faker.internet.username().slice(0, 30),
      platform,
      followers,
      views1d,
      views7d,
      views30d,
      engagementRate: engagement.toFixed(5),
      watchTimeMinutes: faker.number.int({ min: 1_000, max: 500_000 }),
      demographics: demographics(),
      contentCategory: faker.helpers.arrayElement(CATEGORIES),
      createdAt: new Date(start.getTime() + i * 60 * 1000), // 1 minute apart
    };
  });

  await db.insert(creators).values(creatorRows).onConflictDoNothing();

  const insertedCreators = await db
    .select({ id: creators.id, externalId: creators.externalId, platform: creators.platform })
    .from(creators);

  const contentRows = Array.from({ length: 200 }, (_v, i) => {
    const creator = faker.helpers.arrayElement(insertedCreators);
    const engagement = faker.number.float({ min: 0.001, max: 0.2, fractionDigits: 5 });
    const createdAt = new Date(start.getTime() + (100 + i) * 60 * 1000);
    const publishDate = new Date(createdAt.getTime() - faker.number.int({ min: 1, max: 14 }) * 24 * 60 * 60 * 1000);

    return {
      externalId: contentExternalId(),
      creatorId: creator.id,
      url: faker.internet.url(),
      platform: creator.platform,
      views: faker.number.int({ min: 5_000, max: 10_000_000 }),
      likes: faker.number.int({ min: 100, max: 500_000 }),
      comments: faker.number.int({ min: 0, max: 50_000 }),
      shares: faker.number.int({ min: 0, max: 100_000 }),
      engagementRate: engagement.toFixed(5),
      publishDate,
      sponsored: faker.number.float({ min: 0, max: 1 }) < 0.15,
      createdAt,
    };
  });

  await db.insert(content).values(contentRows).onConflictDoNothing();

  // eslint-disable-next-line no-console
  console.log('Seed complete:', {
    creatorsInsertedAttempted: creatorRows.length,
    contentInsertedAttempted: contentRows.length,
  });
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sql.end({ timeout: 5 });
  });

