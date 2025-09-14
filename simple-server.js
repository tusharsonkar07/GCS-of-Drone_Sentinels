const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'DD-GCS Server is running!'
  });
});

// Mock API endpoints
app.get('/api/system/status', (req, res) => {
  res.json({
    drones: {
      surveillance: { connected: true, type: 'mock' },
      operational: { connected: true, type: 'mock' }
    },
    timestamp: Date.now()
  });
});

app.get('/api/drones/status', (req, res) => {
  res.json({
    success: true,
    data: {
      surveillance: { connected: true, battery: 85, position: { lat: 28.6139, lng: 77.2090, alt: 100 } },
      operational: { connected: true, battery: 78, position: { lat: 28.6140, lng: 77.2091, alt: 95 } }
    }
  });
});

app.get('/api/detections', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 'det_1',
        droneId: 'surveillance',
        timestamp: Date.now() - 300000,
        humanLocation: { latitude: 28.6141, longitude: 77.2092 },
        confidence: 0.92,
        detectionClass: 'human'
      }
    ]
  });
});

app.listen(PORT, () => {
  console.log(`🚀 DD-GCS Server running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
});
