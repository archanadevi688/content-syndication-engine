import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { webhookRouter } from './routes/webhook.js';

const app = express();
const PORT = Number(process.env.PORT) || 3002;
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/syndication_engine';

app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => {
  res.status('200').json({ status: 'ok', service: 'ingestion-api' });
});

app.use('/webhooks', webhookRouter);

async function start(): Promise<void> {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Ingestion API listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start Ingestion API:', error);
    process.exit(1);
  }
}

void start();
