// backend/server.js
const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());            // allow frontend to talk to this API
app.use(express.json());    // parse JSON bodies

// Simple health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'project-recognition-backend',
    timestamp: new Date().toISOString(),
  });
});

// Temporary in-memory data (we'll replace with a real DB later)
const observations = [];

// Example route to create a performance observation (MVP stub)
app.post('/api/observations', (req, res) => {
  const { employeeId, supervisorId, teamId, type, notes } = req.body;

  // Minimal validation for now
  if (!employeeId || !supervisorId || !type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newObservation = {
    id: observations.length + 1,
    employeeId,
    supervisorId,
    teamId: teamId || null,
    type,          // 'growth_opportunity' | 'growth_achievement'
    notes: notes || '',
    createdAt: new Date().toISOString(),
  };

  observations.push(newObservation);

  res.status(201).json(newObservation);
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Project Recognition backend listening on port ${PORT}`);
});
