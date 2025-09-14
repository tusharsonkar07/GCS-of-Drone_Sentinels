const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mock data storage
let drones = {
  surveillance: {
    id: 'surveillance',
    name: 'Surveillance Drone',
    status: 'connected',
    position: { lat: 28.6139, lng: 77.2090, alt: 100 },
    battery: 85,
    voltage: 12.4,
    signal: 95,
    speed: 15.2,
    heading: 45,
    lastUpdate: Date.now()
  },
  operational: {
    id: 'operational',
    name: 'Operational Drone',
    status: 'connected',
    position: { lat: 28.6149, lng: 77.2100, alt: 120 },
    battery: 92,
    voltage: 12.8,
    signal: 88,
    speed: 12.8,
    heading: 180,
    lastUpdate: Date.now()
  }
};

let detections = [];
let telemetryHistory = new Map();
let systemHealth = {
  connectedClients: 0,
  timestamp: Date.now(),
  memory: {
    rss: 45.2,
    heapTotal: 25.6,
    heapUsed: 18.3,
    external: 2.1,
    arrayBuffers: 0.5
  },
  uptime: 3600,
  drones: {
    surveillance: { connected: true, lastHeartbeat: Date.now() },
    operational: { connected: true, lastHeartbeat: Date.now() }
  }
};

// Mock users for authentication
const users = [
  { id: 1, username: 'admin', email: 'admin@dd-gcs.com', password: 'admin123', role: 'admin' },
  { id: 2, username: 'operator', email: 'operator@dd-gcs.com', password: 'operator123', role: 'operator' }
];

// API Routes
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime()
  });
});

// Authentication routes
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({
      success: true,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
      token: 'mock-jwt-token-' + Date.now()
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  
  if (users.find(u => u.username === username || u.email === email)) {
    res.status(400).json({ success: false, message: 'User already exists' });
  } else {
    const newUser = {
      id: users.length + 1,
      username,
      email,
      password,
      role: 'operator'
    };
    users.push(newUser);
    res.json({ success: true, message: 'User registered successfully' });
  }
});

// Drone routes
app.get('/api/drones', (req, res) => {
  res.json({ success: true, drones: Object.values(drones) });
});

app.get('/api/drones/:id', (req, res) => {
  const drone = drones[req.params.id];
  if (drone) {
    res.json({ success: true, drone });
  } else {
    res.status(404).json({ success: false, message: 'Drone not found' });
  }
});

app.post('/api/drones/:id/command', (req, res) => {
  const { command, parameters } = req.body;
  const droneId = req.params.id;
  
  console.log(`Command ${command} sent to ${droneId}:`, parameters);
  
  // Simulate command execution
  setTimeout(() => {
    io.emit('command_result', {
      droneId,
      command,
      success: true,
      timestamp: Date.now()
    });
  }, 1000);
  
  res.json({ success: true, message: `Command ${command} sent to ${droneId}` });
});

// Telemetry routes
app.get('/api/telemetry/:droneId', (req, res) => {
  const droneId = req.params.droneId;
  const history = telemetryHistory.get(droneId) || [];
  res.json({ success: true, telemetry: history.slice(0, 100) });
});

// Detection routes
app.get('/api/detections', (req, res) => {
  const { limit = 50, offset = 0 } = req.query;
  const paginatedDetections = detections.slice(offset, offset + limit);
  res.json({ 
    success: true, 
    detections: paginatedDetections,
    total: detections.length,
    limit: parseInt(limit),
    offset: parseInt(offset)
  });
});

app.post('/api/detections', (req, res) => {
  const detection = {
    id: `det_${Date.now()}`,
    ...req.body,
    timestamp: Date.now()
  };
  detections.unshift(detection);
  res.json({ success: true, detection });
});

app.put('/api/detections/:id/verify', (req, res) => {
  const detection = detections.find(d => d.id === req.params.id);
  if (detection) {
    detection.verified = true;
    res.json({ success: true, detection });
  } else {
    res.status(404).json({ success: false, message: 'Detection not found' });
  }
});

// Mission routes
app.get('/api/missions', (req, res) => {
  res.json({ success: true, missions: [] });
});

app.post('/api/missions', (req, res) => {
  const mission = {
    id: `mission_${Date.now()}`,
    ...req.body,
    status: 'planned',
    createdAt: Date.now()
  };
  res.json({ success: true, mission });
});

// System routes
app.get('/api/system/health', (req, res) => {
  res.json({ success: true, health: systemHealth });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);
  systemHealth.connectedClients++;
  
  // Send initial data
  socket.emit('drones_update', Object.values(drones));
  socket.emit('detections_update', detections.slice(0, 10));
  socket.emit('system_health', systemHealth);
  
  // Handle subscriptions
  socket.on('subscribe_drone_telemetry', (droneId) => {
    socket.join(`drone_${droneId}_telemetry`);
    console.log(`📡 Client ${socket.id} subscribed to ${droneId} telemetry`);
  });
  
  socket.on('subscribe_detections', () => {
    socket.join('detections');
    console.log(`🎯 Client ${socket.id} subscribed to detections`);
  });
  
  socket.on('send_drone_command', (data) => {
    const { droneId, command, parameters } = data;
    console.log(`🎮 Command ${command} sent to ${droneId}:`, parameters);
    
    // Simulate command execution
    setTimeout(() => {
      socket.emit('command_result', {
        droneId,
        command,
        success: true,
        timestamp: Date.now()
      });
    }, 1000);
  });
  
  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
    systemHealth.connectedClients--;
  });
});

// Simulate real-time data updates
setInterval(() => {
  // Update drone positions
  Object.values(drones).forEach(drone => {
    drone.position.lat += (Math.random() - 0.5) * 0.0001;
    drone.position.lng += (Math.random() - 0.5) * 0.0001;
    drone.battery = Math.max(0, drone.battery - Math.random() * 0.1);
    drone.lastUpdate = Date.now();
    
    // Add to telemetry history
    const telemetry = {
      type: 'gps',
      droneId: drone.id,
      timestamp: Date.now(),
      data: {
        latitude: drone.position.lat,
        longitude: drone.position.lng,
        altitude: drone.position.alt,
        heading: drone.heading,
        groundspeed: drone.speed,
        battery_remaining: drone.battery
      }
    };
    
    if (!telemetryHistory.has(drone.id)) {
      telemetryHistory.set(drone.id, []);
    }
    const history = telemetryHistory.get(drone.id);
    history.unshift(telemetry);
    if (history.length > 1000) history.pop();
    
    // Broadcast telemetry update
    io.to(`drone_${drone.id}_telemetry`).emit('telemetry_update', telemetry);
  });
  
  // Simulate occasional detections
  if (Math.random() < 0.1) { // 10% chance every 2 seconds
    const droneIds = Object.keys(drones);
    const randomDrone = droneIds[Math.floor(Math.random() * droneIds.length)];
    const drone = drones[randomDrone];
    
    const detection = {
      id: `det_${Date.now()}`,
      droneId: randomDrone,
      timestamp: Date.now(),
      humanLocation: {
        latitude: drone.position.lat + (Math.random() - 0.5) * 0.001,
        longitude: drone.position.lng + (Math.random() - 0.5) * 0.001
      },
      confidence: 0.7 + Math.random() * 0.3,
      detectionClass: 'human',
      verified: false
    };
    
    detections.unshift(detection);
    if (detections.length > 1000) detections.pop();
    
    // Broadcast detection
    io.to('detections').emit('human_detection', detection);
    console.log(`🎯 New detection from ${randomDrone}: ${(detection.confidence * 100).toFixed(1)}% confidence`);
  }
  
  // Update system health
  systemHealth.timestamp = Date.now();
  systemHealth.uptime += 2;
  systemHealth.memory.heapUsed += (Math.random() - 0.5) * 0.1;
  
  // Broadcast system health
  io.emit('system_health', systemHealth);
  
}, 2000); // Update every 2 seconds

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 DD-GCS Server running on port ${PORT}`);
  console.log(`📡 Socket.IO ready for connections`);
  console.log(`🛸 Mock drone data initialized`);
  console.log(`🎯 Detection system active`);
  console.log(`📊 System monitoring enabled`);
});