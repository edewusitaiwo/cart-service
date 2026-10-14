import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import connectDB from './dev-data/db.js';

const PORT = process.env.PORT || 3002;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Cart Service running on port ${PORT}`);
  });
};

startServer();
