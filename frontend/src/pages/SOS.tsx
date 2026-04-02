import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { incidentService } from '@/services/apiClient';
import { Incident } from '@/types/incident';

interface LocationCoords {
  latitude: number;
  longitude: number;
  accuracy: number;
}

interface BatteryInfo {
  percentage: number;
  status: 'charging' | 'discharging' | 'full';
}

export default function SOS() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [message, setMessage] = useState('');
  const [battery, setBattery] = useState<BatteryInfo>({ percentage: 100, status: 'full' });
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [sosActive, setSosActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const watchId = useRef<number | null>(null);

  // Get User Location
  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      () => console.log('Location access denied')
    );

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      }
    );

    return () => {
      if (watchId.current) navigator.geolocation.clearWatch(watchId.current);
    };
  }, []);

  // Get Battery Status
  useEffect(() => {
    const getBatteryStatus = async () => {
      try {
        const bm: any = await (navigator as any).getBattery?.();
        if (bm) {
          setBattery({
            percentage: Math.round(bm.level * 100),
            status: bm.charging ? 'charging' : 'discharging',
          });
          bm.onlevelchange = () =>
            setBattery((p) => ({ ...p, percentage: Math.round(bm.level * 100) }));
        }
      } catch (e) {
        setBattery({ percentage: 75, status: 'discharging' });
      }
    };
    getBatteryStatus();
  }, []);

  // Network Status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch Recent Incidents
  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const data = await incidentService.getMyIncidents();
        setIncidents(Array.isArray(data) ? data.slice(0, 5) : []);
      } catch (err) {
        console.error('Failed to fetch incidents:', err);
      }
    };

    fetchIncidents();
    const interval = setInterval(fetchIncidents, 5000);
    return () => clearInterval(interval);
  }, []);

  // Handle SOS Submit
  const handleSendSOS = async () => {
    if (!location) {
      setAlert({ type: 'error', text: 'Location not available yet. Please enable GPS and try again.' });
      return;
    }

    setLoading(true);
    setSosActive(true);

    try {
      const sosData = {
        emergencyType: 'other',
        description: message || 'Emergency SOS - Immediate assistance needed',
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        severity: 10,
        batteryLevel: battery.percentage,
        networkStatus: isOnline ? 'online' : 'offline',
      };

      await incidentService.reportEmergency(sosData as any);
      
      // Refresh incidents
      const data = await incidentService.getMyIncidents();
      setIncidents(Array.isArray(data) ? data.slice(0, 5) : []);
      setMessage('');
      setAlert({ type: 'success', text: 'SOS request sent successfully. Responders have been notified.' });

      setTimeout(() => setSosActive(false), 2000);
    } catch (err) {
      console.error('Failed to report emergency:', err);
      setAlert({ type: 'error', text: 'Failed to send SOS request. Please try again.' });
      setSosActive(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(null), 3500);
    return () => clearTimeout(timer);
  }, [alert]);

  if (!user) {
    navigate('/auth/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {alert && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl border text-sm font-medium shadow-lg ${
            alert.type === 'success'
              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/40 text-rose-200'
          }`}
        >
          {alert.text}
        </motion.div>
      )}

      {/* Animated background orbs */}
      <div className="fixed top-0 left-0 w-96 h-96 bg-red-500/20 rounded-full blur-3xl animate-pulse pointer-events-none"></div>
      {/* @ts-ignore */}
      <div 
        className="fixed bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse pointer-events-none"
        // @ts-ignore
        // eslint-disable-next-line
        style={{ animationDelay: '1s' }}
      ></div>

      {/* Top Navigation Bar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 backdrop-blur-2xl bg-slate-950/50 border-b border-white/5 z-40"
      >
        <div className="max-w-md mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
              🆘 RescueAI
            </h1>
            <p className="text-xs text-gray-400">Emergency Response</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={logout}
            className="px-3 py-1 rounded-lg text-xs bg-white/10 hover:bg-white/20 text-white/70 border border-white/10"
          >
            Logout
          </motion.button>
        </div>
      </motion.nav>

      {/* Main Content - Centered SOS Area */}
      <div className="fixed inset-0 top-20 flex flex-col items-center justify-center px-4 overflow-y-auto">
        {/* Status Indicators - Top */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative w-full max-w-md mb-12 z-10"
        >
          <div className="grid grid-cols-3 gap-4">
            {/* Location Status */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
              <div className="text-2xl mb-2">📍</div>
              <p className="text-xs text-gray-400">Location</p>
              <p className="text-sm font-bold text-white">
                {location ? `±${Math.round(location.accuracy)}m` : 'Detecting...'}
              </p>
            </div>

            {/* Network Status */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
              <div className={`text-2xl mb-2 ${isOnline ? '🌐' : '❌'}`}></div>
              <p className="text-xs text-gray-400">Connection</p>
              <p className={`text-sm font-bold ${isOnline ? 'text-green-400' : 'text-red-400'}`}>
                {isOnline ? 'Online' : 'Offline'}
              </p>
            </div>

            {/* Battery Status */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
              <div className="text-2xl mb-2">🔋</div>
              <p className="text-xs text-gray-400">Battery</p>
              <p className={`text-sm font-bold ${battery.percentage < 20 ? 'text-red-400' : 'text-white'}`}>
                {battery.percentage}%
              </p>
            </div>
          </div>
        </motion.div>

        {/* Main SOS Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 mb-12"
        >
          {/* Glowing rings */}
          {sosActive && (
            <>
              <motion.div
                animate={{ scale: [1, 1.5], opacity: [1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-full border-2 border-red-500 w-96 h-96"
              />
              <motion.div
                animate={{ scale: [1, 1.3], opacity: [1, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                className="absolute inset-0 rounded-full border-2 border-pink-500 w-96 h-96"
              />
            </>
          )}

          {/* Main Button */}
          <motion.button
            onClick={handleSendSOS}
            disabled={loading || !isOnline}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-80 h-80 rounded-full bg-gradient-to-br from-red-500 to-pink-500 text-white font-bold text-4xl shadow-2xl shadow-red-500/50 hover:shadow-3xl hover:shadow-red-500/70 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center relative overflow-hidden"
          >
            {loading ? (
              <motion.div className="flex flex-col items-center gap-4">
                <motion.div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-xl">Sending...</span>
              </motion.div>
            ) : (
              <motion.span
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                🆘
              </motion.span>
            )}
          </motion.button>

          <p className="text-center mt-8 text-white font-semibold text-xl">
            TAP FOR EMERGENCY
          </p>
        </motion.div>

        {/* Quick Message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="relative z-10 w-full max-w-md mb-8"
        >
          <input
            type="text"
            placeholder="Brief description (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={50}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none transition-all text-center"
          />
        </motion.div>

        {/* Recent Incidents - Bottom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative z-10 w-full max-w-md mb-8"
        >
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              📋 Recent Activity
            </h2>

            {incidents.length === 0 ? (
              <p className="text-xs text-gray-400 text-center">No incidents yet</p>
            ) : (
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {incidents.map((incident) => (
                  <motion.div
                    key={incident.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex justify-between items-start p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-white">
                        {incident.emergencyType || 'Emergency'}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(incident.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        incident.status === 'resolved'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}
                    >
                      {incident.status}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Status Bar */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 backdrop-blur-2xl bg-slate-950/50 border-t border-white/5 z-40"
      >
        <div className="max-w-md mx-auto px-6 py-4 text-center text-xs text-gray-400">
          <p>🔒 Your location is shared with verified responders only</p>
          <p className="mt-1">Last updated: {new Date().toLocaleTimeString()}</p>
        </div>
      </motion.div>
    </div>
  );
}
