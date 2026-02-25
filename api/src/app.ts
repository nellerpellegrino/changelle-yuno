import express from 'express';
import cors from 'cors';
import vatRoutes from './routes/vat.js';
import ratesRoutes from './routes/rates.js';
import validateRoutes from './routes/validate.js';
import { VatError } from './errors/index.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/vat', vatRoutes);
app.use('/api/vat/rates', ratesRoutes);
app.use('/api/vat/validate-id', validateRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof VatError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
