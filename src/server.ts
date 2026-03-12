import cors from 'cors';
import express from 'express';
import { env } from './env.js';
import { rippleRouter } from './routes/ripple.js';
import { tubularRouter } from './routes/tubular.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/', (_req, res) => {
  res.json({
    name: 'mock-analytics-api',
    endpoints: [
      '/tubular/creators',
      '/tubular/videos',
      '/ripple/influencers',
      '/ripple/content',
    ],
  });
});

app.use('/tubular', tubularRouter);
app.use('/ripple', rippleRouter);

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Mock Analytics API listening on http://localhost:${env.PORT}`);
});

