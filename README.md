# Dual-Drone Ground Control Station (DD-GCS)

A comprehensive web-based Ground Control Station for monitoring and controlling two autonomous drones with real-time video streaming, telemetry monitoring, geotagged detection display, and essential drone control capabilities.

## 🚀 Features

### Core Functionality
- **Dual Drone Management**: Monitor and control two drones simultaneously
- **Real-time Video Streaming**: Live video feeds from both drones with recording capabilities
- **Telemetry Monitoring**: GPS position, battery status, flight parameters, and system health
- **Human Detection**: AI-powered human detection with geotagged location display
- **Interactive Map**: Real-time drone tracking with Leaflet.js integration
- **Mission Control**: Waypoint-based flight planning and mission management
- **WebSocket Communication**: Real-time data updates via Socket.IO

### Technical Features
- **MERN Stack**: MongoDB, Express.js, React.js, Node.js
- **MAVLink Integration**: Protocol for drone communication and telemetry
- **Video Streaming**: WebRTC/HLS support with FFmpeg processing
- **Performance Optimized**: Memory management for 8GB RAM systems
- **Responsive UI**: Modern Material-UI interface with dark theme
- **Real-time Updates**: Live telemetry, detections, and system status

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **Socket.IO** for real-time communication
- **MongoDB** for data storage
- **MAVLink** for drone communication
- **FFmpeg** for video processing
- **JWT** for authentication

### Frontend
- **React 18** with TypeScript
- **Material-UI** for components
- **Leaflet.js** for interactive maps
- **Chart.js** for data visualization
- **Socket.IO Client** for real-time updates

### Infrastructure
- **Docker** containerization
- **MongoDB** database
- **Redis** caching (optional)
- **FFmpeg** video processing

## 📋 Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** 8.0.0 or higher
- **MongoDB** 7.0 or higher
- **Docker** (optional, for containerized deployment)
- **8GB RAM** minimum (as specified in requirements)

## 🚀 Quick Start

### Option 1: Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/tusharsonkar07/dd-gcs-system.git
   cd dd-gcs-system
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   cp backend/env.example backend/.env
   # Edit backend/.env with your configuration
   ```

4. **Start MongoDB** (if not using Docker)
   ```bash
   # Make sure MongoDB is running on localhost:27017
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/health

### Option 2: Docker Setup

1. **Clone and navigate to the project**
   ```bash
   git clone https://github.com/tusharsonkar07/dd-gcs-system.git
   cd dd-gcs-system
   ```

2. **Start with Docker Compose**
   ```bash
   npm run docker:dev
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/dd-gcs

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# MAVLink Configuration (Enable in production)
ENABLE_MAVLINK=false
SURVEILLANCE_DRONE_CONNECTION=tcp://192.168.1.101:5760
OPERATIONAL_DRONE_CONNECTION=tcp://192.168.1.102:5760

# Video Stream Configuration (Enable in production)
ENABLE_VIDEO_STREAMS=false
SURVEILLANCE_RTSP_URL=rtsp://192.168.1.101:8554/stream
OPERATIONAL_RTSP_URL=rtsp://192.168.1.102:8554/stream

# Development Settings
ENABLE_MOCK_DATA=true
MOCK_TELEMETRY_INTERVAL=1000
```

### Drone Configuration

For production use with real drones:

1. **Enable MAVLink**: Set `ENABLE_MAVLINK=true`
2. **Configure Connections**: Update drone connection strings
3. **Enable Video Streams**: Set `ENABLE_VIDEO_STREAMS=true`
4. **Configure RTSP URLs**: Update video stream URLs

## 📊 System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (MongoDB)     │
│   Port: 3000    │    │   Port: 5000    │    │   Port: 27017   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │              ┌─────────────────┐
         │              │   Socket.IO     │
         └──────────────►│   WebSocket     │
                        │   Real-time     │
                        └─────────────────┘
                                 │
                        ┌─────────────────┐
                        │   MAVLink       │
                        │   Drone Comm    │
                        └─────────────────┘
                                 │
                        ┌─────────────────┐
                        │   Drones        │
                        │   (2x)          │
                        └─────────────────┘
```

## 🎮 Usage

### Dashboard Overview
- **System Status**: Monitor connection status and system health
- **Video Feeds**: View live video streams from both drones
- **Interactive Map**: Track drone positions and detections
- **Telemetry Panel**: Monitor real-time flight data
- **Detection Panel**: View human detections with confidence scores
- **Mission Control**: Send commands and manage missions

### Drone Commands
- **Takeoff**: Launch drone to specified altitude
- **Land**: Land at current position
- **Return Home**: Return to launch position
- **Emergency Stop**: Immediate stop and disarm

### Mission Management
- **Create Missions**: Plan waypoint-based flights
- **Start/Pause/Abort**: Control mission execution
- **Monitor Progress**: Track mission completion

## 🔍 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Drones
- `GET /api/drones/status` - Get all drone status
- `POST /api/drones/command/:droneId` - Send command to drone
- `GET /api/drones/health/:droneId` - Get drone health info

### Telemetry
- `GET /api/telemetry/latest/:droneId` - Get latest telemetry
- `GET /api/telemetry/history/:droneId` - Get telemetry history
- `GET /api/telemetry/stats/:droneId` - Get telemetry statistics

### Detections
- `GET /api/detections` - Get recent detections
- `GET /api/detections/:id` - Get specific detection
- `PATCH /api/detections/:id` - Update detection

### Missions
- `GET /api/missions` - Get all missions
- `POST /api/missions` - Create new mission
- `POST /api/missions/:id/start` - Start mission
- `POST /api/missions/:id/abort` - Abort mission

### Video
- `GET /api/video/status` - Get video stream status
- `POST /api/video/record/start` - Start recording
- `POST /api/video/record/stop` - Stop recording

## 🧪 Development

### Project Structure
```
dd-gcs-system/
├── backend/                 # Node.js backend
│   ├── config/             # Database configuration
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── middleware/         # Express middleware
│   └── server.js           # Main server file
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── types/          # TypeScript types
│   │   └── App.tsx         # Main app component
│   └── public/             # Static files
├── docker-compose.dev.yml  # Development Docker setup
├── Dockerfile              # Production Docker image
└── README.md               # This file
```

### Available Scripts
- `npm run dev` - Start development servers
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run docker:dev` - Start with Docker Compose
- `npm run docker:prod` - Start production with Docker

### Adding New Features
1. **Backend**: Add routes in `backend/routes/`
2. **Frontend**: Add components in `frontend/src/components/`
3. **Types**: Update TypeScript types in `frontend/src/types/`
4. **Database**: Add models in `backend/models/`

## 🚀 Deployment

### Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set production environment variables**
   ```bash
   # Update backend/.env with production values
   NODE_ENV=production
   ENABLE_MAVLINK=true
   ENABLE_VIDEO_STREAMS=true
   ```

3. **Start with Docker**
   ```bash
   npm run docker:prod
   ```

### Performance Optimization
- **Memory Management**: Optimized for 8GB RAM systems
- **Video Streaming**: Adaptive quality based on system resources
- **Database Indexing**: Optimized queries for telemetry and detections
- **Caching**: Redis integration for improved performance

## 🔒 Security

- **JWT Authentication**: Secure user authentication
- **Input Validation**: Sanitized inputs and validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Configuration**: Proper cross-origin resource sharing
- **Helmet.js**: Security headers and protection

## 📈 Monitoring

- **Health Checks**: Built-in health monitoring endpoints
- **System Metrics**: Memory usage, uptime, and performance
- **Error Logging**: Comprehensive error tracking
- **Real-time Status**: Live system health updates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the API endpoints

## 🎯 Roadmap

- [ ] Advanced mission planning
- [ ] Multi-drone coordination
- [ ] Enhanced video analytics
- [ ] Mobile app support
- [ ] Cloud deployment options
- [ ] Advanced AI detection models

---

**Built with ❤️ for autonomous drone operations**
