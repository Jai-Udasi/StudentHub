import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`StudentHub backend running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start StudentHub backend:', error.message);
    process.exit(1);
  }
}

startServer();
