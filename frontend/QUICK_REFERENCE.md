# 🚀 RescueAI Frontend - Quick Reference

## 📁 Project Structure at a Glance

```
frontend/
├── src/
│   ├── components/ui/          # UI component library
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Form.tsx
│   │   ├── Modal.tsx
│   │   ├── Badge.tsx
│   │   └── Toast.tsx
│   ├── components/
│   │   ├── Layout.tsx          # App layout & routing
│   │   ├── Map.tsx             # Map visualization
│   │   └── Chatbot.tsx         # LLM assistant
│   ├── pages/
│   │   ├── Home.tsx            # Landing page
│   │   ├── Login.tsx           # Auth
│   │   ├── Register.tsx        # Auth
│   │   ├── CitizenDashboard.tsx
│   │   ├── ResponderDashboard.tsx
│   │   └── AdminDashboard.tsx
│   ├── services/
│   │   ├── apiClient.ts        # 40+ API endpoints
│   │   ├── websocket.ts        # Real-time WebSocket
│   │   └── index.ts
│   ├── context/
│   │   └── authStore.ts        # Zustand auth store
│   ├── types/
│   │   ├── auth.ts
│   │   ├── incident.ts
│   │   ├── responder.ts
│   │   └── admin.ts
│   ├── hooks/
│   │   └── index.ts            # Custom hooks
│   ├── utils/
│   │   └── helpers.ts          # Utility functions
│   ├── App.tsx                 # Main router
│   └── main.jsx                # Entry point
├── .env.example                # Environment template
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.cjs
```

## 🎯 Common Tasks

### Starting Development
```bash
npm install
npm run dev
# http://localhost:5173
```

### Building for Production
```bash
npm run build
npm run preview
```

### Type Checking
```bash
npm run type-check
```

### Running Tests
```bash
npm test
npm run cypress:open
```

## 🔐 Authentication Flow

1. User visits `/auth/login` or `/auth/register`
2. Credentials sent to backend via `authService.login()` or `authService.register()`
3. Backend returns JWT token + user data
4. Token stored in localStorage
5. User redirected to `/{role}` dashboard
6. Protected routes check token via `useAuth()` hook
7. Any 401 response triggers logout and redirect to `/auth`

## 🌐 API Usage Examples

### Making API Calls
```typescript
import { incidentService, responderService } from '@/services';

// Report emergency
const incident = await incidentService.reportEmergency({
  emergencyType: 'fire',
  description: 'Building on fire',
  location: { latitude: 20.59, longitude: 78.96 },
  severity: 9
});

// Get nearby responders
const responders = await dispatchService.getNearbyResponders(
  20.59, 78.96, 5 // lat, lng, radius(km)
);
```

## 🎣 Using Hooks

```typescript
import { useAuth, useGeolocation, useWatchPosition } from '@/hooks';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();
  const { location, error } = useGeolocation();
  const { location: currentLoc } = useWatchPosition();
  
  return (
    <div>
      {user && <p>Welcome, {user.fullName}</p>}
      <p>Location: {location?.latitude}</p>
    </div>
  );
}
```

## 🎨 Using UI Components

```typescript
import { Card, CardHeader, CardBody } from '@/components/ui';
import { Button } from '@/components/ui';
import { Input, Select } from '@/components/ui';
import { Modal } from '@/components/ui';
import { Badge, StatusBadge } from '@/components/ui';

// Card
<Card>
  <CardHeader title="Title" subtitle="Subtitle" />
  <CardBody>Content</CardBody>
</Card>

// Button
<Button variant="primary" size="lg" onClick={() => {}}>
  Click me
</Button>

// Form
<Input label="Name" error={error} required />
<Select label="Type" options={[]} />

// Modal
<Modal open={true} onClose={() => {}} title="Title">
  Content
</Modal>

// Badge
<StatusBadge status="resolved" />
```

## 🔗 WebSocket Events

### Listening to Events
```typescript
import { subscribeToIncidentUpdates } from '@/services/websocket';

const unsubscribe = subscribeToIncidentUpdates(incidentId, (data) => {
  console.log('Incident updated:', data);
});

// Cleanup
unsubscribe?.();
```

### Emitting Events
```typescript
import { emitUpdateLocation, emitResponderStatusChange } from '@/services/websocket';

emitUpdateLocation(latitude, longitude);
emitResponderStatusChange('available');
```

## 📊 Using Charts (Recharts)

```typescript
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { ResponsiveContainer } from 'recharts';

<ResponsiveContainer width="100%" height={300}>
  <LineChart data={data}>
    <Line type="monotone" dataKey="count" stroke="#FF6B6B" />
  </LineChart>
</ResponsiveContainer>
```

## 🗺️ Using Maps (Leaflet)

```typescript
import { MapView } from '@/components/Map';

<MapView
  center={[20.59, 78.96]}
  zoom={12}
  incidents={incidents}
  responders={responders}
  onIncidentClick={(incident) => {}}
/>
```

## 💬 Using Chatbot

```typescript
import { AIChatbot } from '@/components/Chatbot';

<AIChatbot
  incidentId={incidentId}
  title="🤖 AI Assistant"
/>
```

## 🔐 Protected Routes

```typescript
import { ProtectedRoute } from '@/components/Layout';

<Route
  path="/admin"
  element={
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>
```

## 📱 Using Geolocation

```typescript
import { useGeolocation, useWatchPosition } from '@/hooks';

// Get location once
const { location, error, loading } = useGeolocation();

// Watch location in real-time
const { location: currentLocation } = useWatchPosition();
```

## 🛠️ Creating New Pages

1. Create file in `src/pages/NewPage.tsx`
2. Import components and hooks
3. Use `useAuth()` to get user
4. Use Zustand store if needed
5. Add route in `App.tsx`
6. Wrap with `<ProtectedRoute>` if needed

## 🧪 Creating New Components

1. Create in `src/components/MyComponent.tsx`
2. Export component function
3. Use TypeScript interfaces for props
4. Import UI components from `@/components/ui`
5. Use Framer Motion for animations

## 📝 Form Validation

```typescript
import { isValidEmail, isValidPhone } from '@/utils/helpers';

const [errors, setErrors] = useState<Record<string, string>>({});

const validate = () => {
  const newErrors: Record<string, string> = {};
  
  if (!isValidEmail(email)) newErrors.email = 'Invalid email';
  if (!isValidPhone(phone)) newErrors.phone = 'Invalid phone';
  
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

## 🎬 Adding Animations

```typescript
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  whileHover={{ scale: 1.05 }}
  transition={{ duration: 0.3 }}
>
  Animated content
</motion.div>
```

## 📋 Environment Variables

```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
VITE_MAPBOX_TOKEN=pk-...
VITE_OPENAI_API_KEY=sk-...
VITE_FIREBASE_PROJECT_ID=...
```

## 🔌 Adding New API Endpoints

1. Open `src/services/apiClient.ts`
2. Add endpoint to appropriate service object
3. Use axios methods: `get()`, `post()`, `patch()`, etc.
4. Add TypeScript return type
5. Use in components via imported service

## 🧩 State Management Pattern

```typescript
import { create } from 'zustand';

interface MyStore {
  count: number;
  increment: () => void;
}

export const useMyStore = create<MyStore>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));

// Usage
const count = useMyStore((state) => state.count);
const increment = useMyStore((state) => state.increment);
```

## 🎓 Useful Resources

- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [Vite Guide](https://vitejs.dev/)
- [Socket.io Docs](https://socket.io/docs/v4/client-api/)
- [Zustand Docs](https://github.com/pmndrs/zustand)

## 🐛 Debugging Tips

1. **Check Console**: Open DevTools (F12)
2. **Network Tab**: Inspect API calls
3. **React DevTools**: View component tree
4. **Local Storage**: Check auth tokens
5. **Debug Logs**: Set `localStorage.setItem('debug', 'true')`

## 📞 Common Errors & Fixes

| Error | Fix |
|-------|-----|
| "Cannot find module" | Check import path uses `@/` aliases |
| "CORS error" | Check `VITE_API_URL` and backend CORS settings |
| "401 Unauthorized" | Token expired, user redirected to login |
| "WebSocket error" | Check `VITE_WS_URL` and backend WebSocket setup |
| "geolocation not available" | Run on localhost or HTTPS |

---

**Happy coding! 🚀**
