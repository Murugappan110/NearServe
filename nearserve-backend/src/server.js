import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be a valid TCP port number.');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is required before starting the API.');
  process.exit(1);
}

try {
  await connectDatabase();
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`NearServe API listening on port ${port}`);
  });
  server.on('error', (error) => {
    console.error(`NearServe API failed to listen: ${error.code || 'unknown error'}`);
    process.exit(1);
  });
} catch (error) {
  const message = error instanceof Error && error.message.startsWith('MONGODB_URI is missing')
    ? error.message
    : 'MongoDB connection failed. Check MONGODB_URI and Atlas network access.';
  console.error(message);
  process.exit(1);
}
