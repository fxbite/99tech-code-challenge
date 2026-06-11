import express from 'express';
import cors from 'cors';
import resourceRoutes from './routes/resource';
import { getDb } from './db/db';

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Set up routes
app.use('/api/v1/resources', resourceRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

async function startServer() {
  try {
    // 1. Initialize SQLite Database Schema
    await getDb();

    // 2. Start Express app listening
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to initialize server:', error);
    process.exit(1);
  }
}

startServer();
