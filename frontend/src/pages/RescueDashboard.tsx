import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Chatbot from '@/components/Chatbot';
import EmergencyMap from '@/components/EmergencyMap';
import { incidentService } from '@/services/apiClient';

interface Incident {
  id: string;
  type: string;
  location: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  severity: number;
  assignedTo: string;
  status: string;
  time: string;
  latitude: number;
  longitude: number;
  description: string;
}

interface Responder {
  id: string;
  name: string;
  type: string;
  status: string;
  distance: number;
  eta: number;
  efficiency: number;
}

export default function RescueDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('incidents');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch real incidents from API
  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        const data = await incidentService.getIncidents();
        console.log('Fetched incidents:', data);
        
        // Transform API response to match Incident interface
        // @ts-ignore
        const transformedIncidents: Incident[] = Array.isArray(data) ? data.map((item: any) => ({
          id: item.id || `INC${Math.random()}`,
          type: item.type || item.emergencyType || 'General',
          location: item.location || 'Unknown',
          priority: item.priority || 'MEDIUM',
          severity: item.severity || 0.5,
          assignedTo: item.assignedTo || 'Unassigned',
          status: item.status || 'PENDING',
          time: item.time || new Date().toLocaleTimeString(),
          latitude: item.latitude || 0,
          longitude: item.longitude || 0,
          description: item.description || '',
        })) : [];
        
        setIncidents(transformedIncidents);
      } catch (err) {
        console.error('Failed to fetch incidents:', err);
        setError('Failed to load incidents');
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();

    // Set up polling to refresh incidents every 10 seconds
    const interval = setInterval(fetchIncidents, 10000);
    return () => clearInterval(interval);
  }, []);

  const [responders] = useState<Responder[]>([
    { id: 'R001', name: 'Ambulance Team 1', type: 'Ambulance', status: 'ACTIVE', distance: 1.2, eta: 4, efficiency: 96 },
    { id: 'R002', name: 'Ambulance Team 2', type: 'Ambulance', status: 'ACTIVE', distance: 2.5, eta: 6, efficiency: 92 },
    { id: 'R003', name: 'Fire Team 3', type: 'Fire Engine', status: 'ACTIVE', distance: 3.1, eta: 5, efficiency: 89 },
    { id: 'R004', name: 'Police Unit 1', type: 'Police', status: 'IDLE', distance: 4.2, eta: 8, efficiency: 94 },
    { id: 'R005', name: 'Fire Team 1', type: 'Fire Engine', status: 'IDLE', distance: 5.0, eta: 10, efficiency: 91 },
  ]);

  const [resources] = useState({
    ambulances: 5,
    firetrucks: 3,
    police: 4,
    medicalTeams: 6,
  });

  const [predictions] = useState({
    predictedIncidents: 18,
    highRiskZones: ['Zone A', 'Zone C'],
    floodRisk: 'HIGH',
    avgResponseTime: '5.2 min',
  });

  const [analyticsData] = useState({
    today: { incidents: 12, resolved: 8, pending: 4, avgResponseTime: 5.2 },
    thisWeek: { incidents: 87, resolved: 78, pending: 9, avgResponseTime: 5.4 },
    topIncidents: [
      { type: 'Accident', count: 28, percentage: 32 },
      { type: 'Medical Emergency', count: 24, percentage: 28 },
      { type: 'Fire', count: 18, percentage: 21 },
      { type: 'Other', count: 17, percentage: 19 },
    ],
  });

  // @ts-ignore
  if (!user || (user.role !== 'admin' && user.role !== 'rescue')) {
    // @ts-ignore
    navigate('/auth/login');
    return null;
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'from-red-500 to-pink-500';
      case 'HIGH':
        return 'from-orange-500 to-red-500';
      case 'MEDIUM':
        return 'from-yellow-500 to-orange-500';
      default:
        return 'from-blue-500 to-cyan-500';
    }
  };

  const getPriorityBg = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-red-500/20 border-red-500/50';
      case 'HIGH':
        return 'bg-orange-500/20 border-orange-500/50';
      case 'MEDIUM':
        return 'bg-yellow-500/20 border-yellow-500/50';
      default:
        return 'bg-blue-500/20 border-blue-500/50';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Animated background orbs */}
      <div className="fixed top-0 left-0 w-96 h-96 bg-red-500/20 rounded-full blur-3xl animate-pulse pointer-events-none"></div>
      {/* @ts-ignore */}
      <div 
        className="fixed bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" 
        // @ts-ignore
        // eslint-disable-next-line
        style={{ animationDelay: '1s' }}
      ></div>

      {/* Top Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 backdrop-blur-2xl bg-slate-950/50 border-b border-white/5 z-40"
      >
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
              🔴 RESQON-AI
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 border border-green-500/50 text-green-400">
              LIVE OPERATIONS
            </span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={logout}
            className="px-4 py-2 rounded-lg text-sm bg-white/10 hover:bg-white/20 text-white border border-white/10"
          >
            Logout
          </motion.button>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="pt-20 px-6 pb-6 max-w-7xl mx-auto">
        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 mb-6 flex-wrap"
        >
          {['incidents', 'analytics', 'map', 'responders', 'predictions', 'insights'].map((tab) => (
            <motion.button
              key={tab}
              onClick={() => setActiveTab(tab)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/50'
                  : 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </motion.button>
          ))}
        </motion.div>

        {/* Incidents Tab */}
        {activeTab === 'incidents' && (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            {/* Real-Time Stats */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              {[
                { label: 'Active Incidents', value: incidents.filter((i) => i.status !== 'RESOLVED').length, color: 'from-red-500 to-pink-500' },
                { label: 'Critical', value: incidents.filter((i) => i.priority === 'CRITICAL').length, color: 'from-red-600 to-red-500' },
                { label: 'Avg Response Time', value: '5.2 min', color: 'from-cyan-500 to-blue-500' },
                { label: 'Resolved Today', value: '24', color: 'from-green-500 to-emerald-500' },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className={`backdrop-blur-xl bg-gradient-to-br ${stat.color} bg-opacity-10 border border-white/10 rounded-2xl p-6`}
                >
                  <p className="text-xs text-white/60 mb-2">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
              ))}
            </motion.div>

            {/* Incidents Table */}
            <motion.div variants={itemVariants} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">ID</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Type</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Location</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Priority</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Assigned To</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Status</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incidents.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center">
                          <p className="text-white/60 text-lg">No incidents yet. System is monitoring...</p>
                          <p className="text-white/40 text-sm mt-2">New SOS requests will appear here in real-time</p>
                        </td>
                      </tr>
                    ) : (
                      incidents.map((incident, idx) => (
                      <motion.tr
                        key={incident.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => setSelectedIncident(incident)}
                        className={`border-b border-white/5 hover:bg-white/10 transition-all cursor-pointer ${getPriorityBg(
                          incident.priority
                        )}`}
                      >
                        <td className="px-6 py-4 font-mono font-bold text-red-400">{incident.id}</td>
                        <td className="px-6 py-4 text-white">{incident.type}</td>
                        <td className="px-6 py-4 text-white/80">{incident.location}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${getPriorityColor(
                              incident.priority
                            )} bg-clip-text text-transparent`}
                          >
                            {incident.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-white/80">{incident.assignedTo}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              incident.status === 'RESOLVED'
                                ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                                : incident.status === 'DISPATCHED'
                                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                            }`}
                          >
                            {incident.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-white/60">{incident.time}</td>
                      </motion.tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>

            {/* Selected Incident Details */}
            {selectedIncident && (
              <motion.div
                variants={itemVariants}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="backdrop-blur-2xl bg-gradient-to-br from-red-500/10 to-pink-500/10 border border-red-500/30 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-white mb-4">📋 Incident Details</h3>
                  <div className="space-y-3">
                    <p className="text-sm text-white/80">
                      <span className="font-semibold">ID:</span> {selectedIncident.id}
                    </p>
                    <p className="text-sm text-white/80">
                      <span className="font-semibold">Type:</span> {selectedIncident.type}
                    </p>
                    <p className="text-sm text-white/80">
                      <span className="font-semibold">Location:</span> {selectedIncident.location}
                    </p>
                    <p className="text-sm text-white/80">
                      <span className="font-semibold">Description:</span> {selectedIncident.description}
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-4">🤖 AI Analysis</h3>
                  <div className="space-y-3">
                    <p className="text-sm text-white/80">
                      <span className="font-semibold">Severity Score:</span> {(selectedIncident.severity * 100).toFixed(0)}%
                    </p>
                    <p className="text-sm text-white/80">
                      <span className="font-semibold">Assigned To:</span> {selectedIncident.assignedTo}
                    </p>
                    <p className="text-sm text-white/80">
                      <span className="font-semibold">Est. Arrival:</span> 5-6 minutes
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="mt-4 px-4 py-2 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold text-sm hover:shadow-lg hover:shadow-red-500/50 transition-all"
                    >
                      Update Status
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {/* Today's Stats */}
              <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">📊 Today's Overview</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Total Incidents', value: analyticsData.today.incidents, color: 'text-red-400' },
                    { label: 'Resolved', value: analyticsData.today.resolved, color: 'text-green-400' },
                    { label: 'Pending', value: analyticsData.today.pending, color: 'text-yellow-400' },
                    { label: 'Avg Response', value: analyticsData.today.avgResponseTime + ' min', color: 'text-blue-400' },
                  ].map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex justify-between items-center pb-3 border-b border-white/5"
                    >
                      <span className="text-white/70">{item.label}</span>
                      <span className={`font-bold text-xl ${item.color}`}>{item.value}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Incident Distribution */}
              <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">📈 Incident Types</h3>
                <div className="space-y-3">
                  {analyticsData.topIncidents.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <div className="flex justify-between mb-1">
                        <span className="text-white text-sm">{item.type}</span>
                        <span className="text-white/60 text-sm">{item.count} ({item.percentage}%)</span>
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.1 }}
                          className="h-full bg-gradient-to-r from-red-500 to-pink-500"
                        ></motion.div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Weekly Stats */}
            <motion.div
              variants={itemVariants}
              className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6"
            >
              <h3 className="text-lg font-bold text-white mb-6">📅 Weekly Performance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Incidents', value: analyticsData.thisWeek.incidents, icon: '🚨' },
                  { label: 'Resolved', value: analyticsData.thisWeek.resolved, icon: '✅' },
                  { label: 'Pending', value: analyticsData.thisWeek.pending, icon: '⏱️' },
                  { label: 'Avg Response', value: analyticsData.thisWeek.avgResponseTime + ' min', icon: '⚡' },
                ].map((stat, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4 text-center"
                  >
                    <span className="text-2xl">{stat.icon}</span>
                    <p className="text-white font-bold text-2xl mt-2">{stat.value}</p>
                    <p className="text-white/60 text-xs mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Map Tab */}
        {activeTab === 'map' && (
          <motion.div variants={itemVariants} className="space-y-6">
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden h-96">
              <EmergencyMap incidents={incidents} responders={responders} />
            </div>

            {/* Incident Details */}
            <motion.div
              variants={itemVariants}
              className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6"
            >
              <h3 className="text-lg font-bold text-white mb-4">📍 Active Incidents on Map</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {incidents.length > 0 ? (
                  incidents.map((incident) => (
                    <motion.div
                      key={incident.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                    >
                      <div className="flex-1">
                        <p className="text-white font-semibold text-sm">{incident.type}</p>
                        <p className="text-white/60 text-xs">{incident.location}</p>
                        <p className="text-white/40 text-xs">📍 {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                          incident.priority === 'CRITICAL'
                            ? 'bg-red-500/80'
                            : incident.priority === 'HIGH'
                            ? 'bg-orange-500/80'
                            : incident.priority === 'MEDIUM'
                            ? 'bg-yellow-500/80'
                            : 'bg-green-500/80'
                        }`}>
                          {incident.priority}
                        </span>
                        <span className="text-white/50 text-xs whitespace-nowrap">{incident.time}</span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-white/50 text-center py-4">
                    No active incidents
                  </div>
                )}
              </div>
            </motion.div>

            {/* Map Information */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-3 gap-4"
            >
              <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
                <div className="text-2xl mb-2">🚨</div>
                <p className="text-white font-bold text-lg">{incidents.length}</p>
                <p className="text-white/60 text-xs">Active Incidents</p>
              </div>
              <div className="backdrop-blur-xl bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-center">
                <div className="text-2xl mb-2">🚑</div>
                <p className="text-white font-bold text-lg">{responders.length}</p>
                <p className="text-white/60 text-xs">Responders</p>
              </div>
              <div className="backdrop-blur-xl bg-orange-500/10 border border-orange-500/30 rounded-xl p-4 text-center">
                <div className="text-2xl mb-2">🔥</div>
                <p className="text-white font-bold text-lg">{incidents.filter(i => i.priority === 'CRITICAL' || i.priority === 'HIGH').length}</p>
                <p className="text-white/60 text-xs">High Priority</p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Responders Tab */}
        {activeTab === 'responders' && (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            {/* Resources Overview */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Ambulances', value: resources.ambulances, icon: '🚑', color: 'from-blue-500 to-cyan-500' },
                { label: 'Fire Trucks', value: resources.firetrucks, icon: '🚒', color: 'from-orange-500 to-red-500' },
                { label: 'Police Units', value: resources.police, icon: '🚓', color: 'from-cyan-500 to-blue-500' },
                { label: 'Medical Teams', value: resources.medicalTeams, icon: '👨‍⚕️', color: 'from-green-500 to-emerald-500' },
              ].map((resource, idx) => (
                <div
                  key={idx}
                  className={`backdrop-blur-xl bg-gradient-to-br ${resource.color} bg-opacity-10 border border-white/10 rounded-2xl p-4 text-center`}
                >
                  <span className="text-3xl">{resource.icon}</span>
                  <p className="text-white font-bold text-2xl mt-2">{resource.value}</p>
                  <p className="text-white/60 text-xs mt-1">{resource.label}</p>
                </div>
              ))}
            </motion.div>

            {/* Responders Table */}
            <motion.div variants={itemVariants} className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Name</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Type</th>
                      <th className="px-6 py-4 text-left font-semibold text-white/80">Status</th>
                      <th className="px-6 py-4 text-center font-semibold text-white/80">Distance</th>
                      <th className="px-6 py-4 text-center font-semibold text-white/80">ETA</th>
                      <th className="px-6 py-4 text-center font-semibold text-white/80">Efficiency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {responders.map((responder, idx) => (
                      <motion.tr
                        key={responder.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        className="border-b border-white/5 hover:bg-white/10 transition-all"
                      >
                        <td className="px-6 py-4 font-semibold text-white">{responder.name}</td>
                        <td className="px-6 py-4 text-white/80">{responder.type}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              responder.status === 'ACTIVE'
                                ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                                : 'bg-gray-500/20 text-gray-400 border border-gray-500/50'
                            }`}
                          >
                            {responder.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center text-white/80">{responder.distance} km</td>
                        <td className="px-6 py-4 text-center text-white font-semibold">{responder.eta} min</td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-bold text-white">{responder.efficiency}%</span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Predictions Tab */}
        {activeTab === 'predictions' && (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* AI Predictions */}
              <div className="backdrop-blur-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">🤖 AI Predictions</h3>
                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white/5 rounded-lg p-4 border border-purple-500/30"
                  >
                    <p className="text-white/80 text-sm mb-2">Predicted Incidents Tomorrow</p>
                    <p className="text-3xl font-bold text-purple-300">{predictions.predictedIncidents}</p>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white/5 rounded-lg p-4 border border-blue-500/30"
                  >
                    <p className="text-white/80 text-sm mb-2">Flood Risk Level</p>
                    <p className="text-2xl font-bold text-blue-300">{predictions.floodRisk}</p>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/5 rounded-lg p-4 border border-cyan-500/30"
                  >
                    <p className="text-white/80 text-sm mb-2">Avg Response Time</p>
                    <p className="text-2xl font-bold text-cyan-300">{predictions.avgResponseTime}</p>
                  </motion.div>
                </div>
              </div>

              {/* High Risk Zones */}
              <div className="backdrop-blur-2xl bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">🔥 High-Risk Zones</h3>
                <div className="space-y-3">
                  {predictions.highRiskZones.map((zone, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      className="backdrop-blur-xl bg-red-500/10 border border-red-500/50 rounded-lg p-4"
                    >
                      <p className="text-white font-semibold">{zone}</p>
                      <p className="text-red-300 text-sm mt-2">High accident frequency detected</p>
                      <div className="mt-3 w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full w-4/5 bg-gradient-to-r from-red-500 to-orange-500"></div>
                      </div>
                      <p className="text-white/60 text-xs mt-2">Risk Score: 85%</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Disaster Prediction */}
            <motion.div
              variants={itemVariants}
              className="backdrop-blur-2xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl p-6"
            >
              <h3 className="text-lg font-bold text-white mb-4">⚠️ Disaster Risk Assessment</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { type: 'Flood Risk', probability: 82, zone: 'Zone B' },
                  { type: 'Fire Risk', probability: 65, zone: 'Zone A' },
                  { type: 'Traffic Risk', probability: 58, zone: 'Highway 101' },
                ].map((disaster, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white/5 rounded-lg p-4 border border-white/10"
                  >
                    <p className="text-white font-semibold text-sm">{disaster.type}</p>
                    <p className="text-white/60 text-xs mb-3">{disaster.zone}</p>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-white">{disaster.probability}%</span>
                      <div className="flex-1 h-12 bg-white/10 rounded flex items-end overflow-hidden">
                        {/* @ts-ignore */}
                        <div
                          className="bg-gradient-to-t from-yellow-500 to-orange-500 w-full transition-all"
                          // eslint-disable-next-line
                          style={{ height: `${disaster.probability}%` }}
                        ></div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            <motion.div variants={itemVariants} className="backdrop-blur-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-white mb-6">💡 AI Generated Insights</h3>
              <div className="space-y-4">
                {[
                  {
                    insight: 'Fire incidents increased by 30% in Sector A during evening hours (6 PM - 10 PM).',
                    importance: 'HIGH',
                    action: 'Increase fire truck deployment in Sector A after 5 PM.',
                  },
                  {
                    insight: 'Medical emergencies peak on weekends, averaging 2.3x more incidents.',
                    importance: 'MEDIUM',
                    action: 'Optimize ambulance scheduling for weekend coverage.',
                  },
                  {
                    insight: 'Traffic accidents near Highway 101 intersections account for 42% of incident volume.',
                    importance: 'HIGH',
                    action: 'Deploy traffic control units at critical intersections.',
                  },
                  {
                    insight: 'Average response time improved by 15% after implementing AI dispatch optimization.',
                    importance: 'MEDIUM',
                    action: 'Continue using AI-based responder assignment algorithms.',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`backdrop-blur-xl border rounded-lg p-4 ${
                      item.importance === 'HIGH'
                        ? 'bg-red-500/10 border-red-500/30'
                        : 'bg-yellow-500/10 border-yellow-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">💬</span>
                      <div className="flex-1">
                        <p className="text-white text-sm leading-relaxed">{item.insight}</p>
                        <p className="text-white/60 text-xs mt-3">
                          <span className="font-semibold">Recommended Action:</span> {item.action}
                        </p>
                        <span
                          className={`inline-block mt-3 px-2 py-1 rounded text-xs font-semibold ${
                            item.importance === 'HIGH'
                              ? 'bg-red-500/30 text-red-300 border border-red-500/50'
                              : 'bg-yellow-500/30 text-yellow-300 border border-yellow-500/50'
                          }`}
                        >
                          {item.importance} IMPORTANCE
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Operational Summary */}
            <motion.div
              variants={itemVariants}
              className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6"
            >
              <h3 className="text-lg font-bold text-white mb-4">📊 Operational Summary</h3>
              <p className="text-white/80 text-sm leading-relaxed">
                The RESQON-AI emergency response system is operating at peak efficiency. With AI-driven dispatch optimization,
                the system has reduced average response times by 15% while managing a 35% increase in incident volume. Current
                regional risk heatmaps indicate elevated activity in Zone A and Zone C. Predictive models forecast approximately
                18 incidents for tomorrow with high flood risk in Zone B. All responder teams are active and optimally distributed
                across service zones.
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-40">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-red-500/20 border-t-red-500 animate-spin"></div>
              <p className="text-white text-lg font-semibold">Loading incidents...</p>
            </div>
          </div>
        )}

        {/* LLM Chatbot */}
        <Chatbot />
      </div>
    </div>
  );
}
