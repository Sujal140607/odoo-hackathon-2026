import express from 'express';
import cors from 'cors';
import driverRoutes from './routes/driverRoutes.js';
import safetyRoutes from './routes/safetyRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/drivers', driverRoutes);
app.use('/api/safety', safetyRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'TransitOps Backend' });
});

export default app;