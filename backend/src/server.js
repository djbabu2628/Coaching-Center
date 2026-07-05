/* ============================================================
   BSA Backend — Server Entry Point
   Connects database and starts the HTTP server
   ============================================================ */

const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');

async function startServer() {
  // Connect to MongoDB
  await connectDB();

  // Start server
  const server = app.listen(env.PORT, () => {
    console.log(`\n🚀 BSA API Server running on port ${env.PORT}`);
    console.log(`   Environment: ${env.NODE_ENV}`);
    console.log(`   API URL: http://localhost:${env.PORT}/api`);
    console.log(`   Health: http://localhost:${env.PORT}/api/health\n`);
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(() => {
      console.log('Server closed.');
      process.exit(0);
    });
    // Force close after 10s
    setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle unhandled rejections
  process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    if (env.isProd) {
      server.close(() => process.exit(1));
    }
  });
}

startServer();
