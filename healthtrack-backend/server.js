const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');
const { initializeReminders } = require('./services/reminderService');
const app = require('./app');

connectDB();

// Cron-based reminders (skipped in test runs).
if (process.env.NODE_ENV !== 'test') {
  initializeReminders();
}

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

process.on('unhandledRejection', (err) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;
