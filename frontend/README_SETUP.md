# RescueAI Frontend

A modern, production-ready emergency response platform built with React, TypeScript, and Tailwind CSS.

## 🎯 Overview

RescueAI is a smart city emergency command center that connects citizens in crisis with verified rescue teams in real-time using AI-powered multi-agent orchestration.

## 🚀 Features

### For Citizens
- 🆘 Emergency SOS button with one-tap reporting
- 📍 Real-time location detection and geolocation
- 📸 Photo upload for incident documentation
- 📱 Live tracking of rescue teams
- 🔋 Battery level and network status detection
- 📊 Incident history and status tracking
- 🚑 ETA notifications for responders

### For Responders
- 🚨 Real-time emergency alerts
- 📋 Incident details and assessment
- 📍 Distance and route calculation
- 🚗 Live location sharing
- 📱 Quick accept/reject dispatch
- ✅ Status updates (Available, Busy, Offline)
- 🎯 Active incident management

### For Admins
- 📊 Real-time analytics dashboard
- 📈 Incident trends and distribution
- 👥 Responder management and approval
- 🗺️ Heat maps of incident hotspots
- ⚡ System health monitoring
- 📱 Responder verification workflow
- 🔧 System logs and audit trail

## 🛠️ Tech Stack

- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS + PostCSS
- **State Management**: Zustand
- **Real-time Communication**: Socket.io
- **HTTP Client**: Axios
- **Maps**: Leaflet + react-leaflet
- **Charts**: Recharts + D3.js
- **Animations**: Framer Motion
- **UI Components**: Custom ShadCN-inspired components
- **Build Tool**: Vite
- **Package Manager**: npm

## 📋 Prerequisites

- Node.js 18+ and npm
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Backend API running on `http://localhost:8000`
- Environment variables configured

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Configuration

Create `.env.local` file:

```bash
cp .env.example .env.local
```

Update values in `.env.local`:

```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
VITE_MAPBOX_TOKEN=your_mapbox_token_here
VITE_OPENAI_API_KEY=your_openai_api_key
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_API_KEY=your_firebase_api_key
```

### 3. Run Development Server

```bash
npm run dev
```

Access at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

### 5. Preview Production Build

```bash
npm run preview
```

## 📂 Project Structure

```
src/
├── components/          # Reusable React components
│   ├── ui/             # Base UI components (Button, Card, etc.)
│   └── Layout.tsx      # Layout wrapper and ProtectedRoute
├── pages/              # Page components (dashboards, auth)
├── services/           # API and WebSocket services
├── context/            # Zustand stores (auth, etc.)
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── lib/                # Third-party integrations
├── App.tsx             # Main app routing
├── main.jsx            # Entry point
└── index.css           # Global styles
```

## 🔑 Key Features Explained

### Authentication Flow

1. User registers/logs in via `/auth/login` or `/auth/register`
2. JWT token stored in localStorage
3. Token automatically attached to all API requests
4. WebSocket connection initialized with token
5. User redirected to appropriate dashboard based on role

### Real-time Updates

- WebSocket subscriptions for incident updates
- Live location sharing for responders
- Instant alert notifications
- Real-time incident status updates

### Protected Routes

Routes are protected by role:
- `/citizen` - Citizens only
- `/responder` - Responders only  
- `/admin` - Admins only

Unauthorized access redirects to `/auth/login`

### Data Persistence

- Authentication tokens in `localStorage`
- User profile cached in `localStorage`
- Auto-login on page refresh if token valid
- Automatic logout on token expiration

## 🎨 Component Library

### UI Components

- **Button**: Primary, secondary, danger, success variants
- **Card**: CardHeader, CardBody, CardFooter
- **Input/Select/TextArea**: Form inputs with validation
- **Modal**: Reusable dialog component
- **Badge**: Status badges with variants
- **Toast**: Toast notifications
- **Layout**: Layout wrapper with sidebar/topbar

### Custom Hooks

- `useAuth()` - Authentication context
- `useUser()` - Get current user
- `useGeolocation()` - Get current location
- `useWatchPosition()` - Real-time location tracking
- `useBatteryStatus()` - Device battery info
- `useNetworkStatus()` - Network connectivity
- `useDebounce()` - Debounce values
- `useLocalStorage()` - LocalStorage management

## 🔌 API Integration

Endpoints are organized by service:

### Authentication
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `POST /api/auth/logout`

### Incidents
- `POST /api/report-emergency` - Report SOS
- `GET /api/incidents` - List all incidents
- `GET /api/incidents/{id}` - Get incident details
- `PATCH /api/incidents/{id}` - Update incident status
- `GET /api/incidents/my` - Get user's incidents
- `GET /api/incidents/nearby` - Get nearby incidents

### Responders
- `POST /api/responders/register` - Register responder
- `PATCH /api/responders/status` - Update responder status
- `PATCH /api/responders/location` - Update location
- `GET /api/responders` - List all responders
- `GET /api/responders/{id}` - Get responder details

### Dispatch
- `POST /api/dispatch` - Create dispatch
- `GET /api/dispatch/{id}` - Get dispatch details
- `PATCH /api/dispatch/{id}` - Update dispatch status
- `GET /api/responders/nearby` - Find nearby responders

### Analytics
- `GET /api/analytics` - Get analytics data
- `GET /api/analytics/distribution` - Incident type distribution
- `GET /api/analytics/response-times` - Response time metrics
- `GET /api/analytics/trends` - Incident trends
- `GET /api/analytics/responder-efficiency` - Responder performance
- `GET /api/analytics/risk-zones` - High-risk locations

### Admin
- `GET /api/admin/stats` - System statistics
- `GET /api/admin/health` - System health
- `GET /api/admin/responders/pending` - Pending responders
- `POST /api/admin/responders/{id}/approve` - Approve responder
- `POST /api/admin/responders/{id}/reject` - Reject responder

## 🌐 WebSocket Events

Client listens to:
- `incident:{id}:update` - Incident status change
- `alert:new` - New emergency alert
- `location:update` - Responder location update
- `dispatch:update` - Dispatch status change

Client emits:
- `location:update` - Send location
- `dispatch:accept` - Accept dispatch
- `dispatch:status` - Update dispatch status
- `responder:status` - Change responder status

## 🚨 Emergency Handling

### Priority Classification

System automatically calculates priority based on:
- Severity level (1-10)
- Keywords in description
- Battery level
- Network connectivity
- Location danger level
- Weather severity
- Population density

Levels: Critical → High → Medium → Low

### Auto Dispatch

1. Incident reported with location
2. System queries PostGIS for nearest responders
3. Alerts sent to available responders nearby
4. First to accept gets dispatched
5. Real-time tracking begins

## 🎯 Testing

Run tests:
```bash
npm run type-check  # TypeScript validation
npm run lint        # ESLint
npm test           # Jest tests (if configured)
```

### Cypress E2E Tests

```bash
npm run cypress:open   # Open Cypress UI
npm run cypress:run    # Run tests headless
```

## 🔒 Security Features

- JWT token-based authentication
- CSRF protection headers
- Secure token storage
- Automatic token refresh
- Role-based access control
- Input validation on all forms
- SQL injection prevention via parameterized queries
- XSS protection with proper escaping

## 🌍 Internationalization

Currently supports English. To add languages:

1. Create `/src/locales/[lang].json`
2. Add translation keys
3. Implement i18n hook
4. Wrap components with language provider

## 📊 Analytics

Dashboard tracks:
- Total incidents and status distribution
- Response time metrics
- Incident type frequency
- Responder efficiency ratings
- High-risk zones
- Daily/weekly/monthly trends
- Performance KPIs

## 🐛 Debugging

Enable debug logs:
```javascript
// In console
localStorage.setItem('debug', 'true');
```

View logs in browser console for:
- API requests/responses
- WebSocket events
- Auth state changes
- Location updates

## 📱 Mobile Responsive

- Fully responsive design
- Mobile-first approach
- Touch-friendly buttons and inputs
- Optimized for small screens
- Portrait and landscape modes

## 🚀 Performance Optimization

- Code splitting with React.lazy
- Image optimization
- CSS-in-JS minification
- Lazy loading components
- Efficient re-render with Zustand
- Connection pooling for WebSockets
- Request debouncing

## 🔄 Deployment

### Docker

```bash
docker build -f Dockerfile -t rescueai-frontend .
docker run -p 3000:3000 rescueai-frontend
```

### Vercel

```bash
vercel deploy
```

### Netlify

```bash
netlify deploy
```

### Traditional Server

```bash
npm run build
# Copy dist/ to web server root
# Configure server for SPA routing
```

## 📚 Documentation

- [API Documentation](../backend/README.md)
- [Component Guide](./COMPONENTS.md)
- [Architecture](./ARCHITECTURE.md)
- [Contributing](./CONTRIBUTING.md)

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/resqon/frontend/issues)
- Email: support@rescueai.com
- Discord: [Join community](https://discord.gg/rescueai)

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Vite Guide](https://vitejs.dev/guide/)
- [Socket.io Client](https://socket.io/docs/v4/client-api/)

---

**Made with ❤️ for emergency responders and community safety**
