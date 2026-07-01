const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Allowed CORS origins. A value set via a hosting dashboard's textarea can
// pick up a trailing space or newline, which makes Node reject the
// Access-Control-Allow-Origin header ("Invalid character in header content").
// Trim every entry defensively, and allow a comma-separated list so multiple
// frontends (e.g. preview + production) can be permitted.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profiles', require('./routes/profileRoutes'));
app.use('/api/health-metrics', require('./routes/healthMetricRoutes'));
app.use('/api/medicines', require('./routes/medicineRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/health-records', require('./routes/healthRecordRoutes'));
app.use('/api/lab-results', require('./routes/labResultRoutes'));
app.use('/api/diabetes', require('./routes/diabetesRoutes'));
app.use('/api/advisor', require('./routes/advisorRoutes'));
app.use('/api/foot-care', require('./routes/footCareRoutes'));
app.use('/api/meals', require('./routes/mealRoutes'));
app.use('/api/eco', require('./routes/ecoRoutes'));
app.use('/api/routine', require('./routes/routineRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/precautions', require('./routes/precautionsRoutes'));

app.get('/', (req, res) => {
  res.json({
    message: 'HealthTrack API',
    version: '1.0.0',
    status: 'Running',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
});

// Swagger docs — guarded so tests don't pay the cost
if (process.env.NODE_ENV !== 'test') {
  try {
    const { swaggerSpec, swaggerUi } = require('./swagger');
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));
  } catch (err) {
    console.warn('Swagger not loaded:', err.message);
  }
}

app.use(errorHandler);

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

module.exports = app;
