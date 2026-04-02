import { useState, useEffect } from 'react';
import { useWatchPosition } from '@/hooks';
import { dispatchService, responderService, incidentService } from '@/services/apiClient';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Layout } from '@/components/Layout';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Form';
import { formatTimeAgo, calculateDistance } from '@/utils/helpers';
import { ResponderStatus } from '@/types/responder';
import { Incident, IncidentStatus } from '@/types/incident';
import { motion } from 'framer-motion';

export default function ResponderDashboard() {
  const { location } = useWatchPosition();
  const [activeIncidents, setActiveIncidents] = useState<Incident[]>([]);
  const [pendingAlerts, setPendingAlerts] = useState<Incident[]>([]);
  const [responderStatus, setResponderStatus] = useState<ResponderStatus>(ResponderStatus.AVAILABLE);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (location) {
      responderService.updateLocation(location.latitude, location.longitude).catch(console.error);
    }
  }, [location]);

  const loadData = async () => {
    try {
      const incidents = await incidentService.getIncidents();
      const active = incidents.filter((i) => [IncidentStatus.ASSIGNED, IncidentStatus.IN_PROGRESS].includes(i.status as IncidentStatus));
      const pending = incidents.filter((i) => i.status === IncidentStatus.PENDING);
      setActiveIncidents(active);
      setPendingAlerts(pending.slice(0, 5)); // Only show 5 pending alerts
    } catch (err) {
      console.error('Failed to load incidents:', err);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await responderService.updateStatus(newStatus);
      setResponderStatus(newStatus as ResponderStatus);
      setToast({ message: `Status changed to ${newStatus}`, type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to update status', type: 'error' });
    }
  };

  const handleAcceptIncident = async (incidentId: string) => {
    setLoading(true);
    try {
      const responder = await responderService.getResponder('me');
      await dispatchService.createDispatch(incidentId, responder.id);
      await loadData();
      setSelectedIncident(null);
      setToast({ message: 'Dispatch accepted! En route...', type: 'success' });
    } catch (err: any) {
      setToast({ message: err.response?.data?.detail || 'Failed to accept dispatch', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteIncident = async (incidentId: string) => {
    try {
      await incidentService.updateIncidentStatus(incidentId, IncidentStatus.RESOLVED);
      await loadData();
      setToast({ message: 'Incident marked as resolved', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to resolve incident', type: 'error' });
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Responder Command Center</h1>
            <p className="text-gray-600 mt-2">Manage emergency responses and track incidents</p>
          </div>
          <Select
            value={responderStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            options={[
              { value: ResponderStatus.AVAILABLE, label: '✅ Available' },
              { value: ResponderStatus.BUSY, label: '⏳ Busy' },
              { value: ResponderStatus.ON_BREAK, label: '☕ On Break' },
              { value: ResponderStatus.OFFLINE, label: '⭕ Offline' },
            ]}
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">🚨</div>
              <div className="text-sm text-gray-600">Pending Alerts</div>
              <div className="text-lg font-semibold">{pendingAlerts.length}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">🚗</div>
              <div className="text-sm text-gray-600">Active Incidents</div>
              <div className="text-lg font-semibold">{activeIncidents.length}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">📍</div>
              <div className="text-sm text-gray-600">Location</div>
              <div className="text-xs font-mono">
                {location ? `${location.latitude.toFixed(2)}°` : 'Detecting...'}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">{responderStatus === ResponderStatus.AVAILABLE ? '✅' : '⏸️'}</div>
              <div className="text-sm text-gray-600">Status</div>
              <StatusBadge status={responderStatus} />
            </CardBody>
          </Card>
        </div>

        {/* Pending Alerts */}
        {pendingAlerts.length > 0 && (
          <Card className="border-2 border-red-200 bg-red-50">
            <CardHeader
              title="🚨 Incoming Alerts"
              subtitle={`${pendingAlerts.length} new emergency ${pendingAlerts.length === 1 ? 'call' : 'calls'}`}
            />
            <CardBody className="space-y-3">
              {pendingAlerts.map((incident) => {
                const distance = location
                  ? calculateDistance(
                      location.latitude,
                      location.longitude,
                      incident.location.latitude,
                      incident.location.longitude
                    )
                  : null;

                return (
                  <motion.div
                    key={incident.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-white border-2 border-red-300 rounded-lg p-4 flex items-start justify-between cursor-pointer hover:shadow-lg transition-all"
                    onClick={() => setSelectedIncident(incident)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="danger">{incident.priority.toUpperCase()}</Badge>
                        <span className="text-sm font-semibold">{incident.emergencyType}</span>
                      </div>
                      <p className="text-gray-700 mb-2">{incident.description}</p>
                      <div className="flex gap-4 text-xs text-gray-500">
                        {distance !== null && <span>📍 {distance.toFixed(1)}km away</span>}
                        <span>🕐 {formatTimeAgo(incident.createdAt)}</span>
                        <span>⚠️ Severity: {incident.severity}/10</span>
                      </div>
                    </div>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                        e?.stopPropagation();
                        handleAcceptIncident(incident.id);
                      }}
                      loading={loading}
                    >
                      📱 Accept
                    </Button>
                  </motion.div>
                );
              })}
            </CardBody>
          </Card>
        )}

        {/* Active Incidents */}
        <Card>
          <CardHeader title="🚗 Active Incidents" subtitle="Your assigned emergency responses" />
          <CardBody className="space-y-3">
            {activeIncidents.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No active incidents</p>
            ) : (
              activeIncidents.map((incident) => (
                <div
                  key={incident.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-semibold">{incident.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{incident.description}</p>
                    </div>
                    <StatusBadge status={incident.status} />
                  </div>
                  <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                    <div className="text-xs text-gray-500">
                      📍 {incident.location.address || 'Unknown location'}
                    </div>
                    {incident.status === IncidentStatus.IN_PROGRESS && (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleCompleteIncident(incident.id)}
                      >
                        ✅ Complete
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        {/* Incident Detail Modal */}
        <Modal
          open={!!selectedIncident}
          title={`${selectedIncident?.emergencyType.toUpperCase()} - ${selectedIncident?.priority.toUpperCase()}`}
          size="lg"
          onClose={() => setSelectedIncident(null)}
          footer={
            selectedIncident?.status === IncidentStatus.PENDING ? (
              <>
                <Button variant="secondary" onClick={() => setSelectedIncident(null)}>
                  Decline
                </Button>
                <Button
                  variant="success"
                  onClick={() => handleAcceptIncident(selectedIncident.id)}
                  loading={loading}
                >
                  Accept Dispatch
                </Button>
              </>
            ) : (
              <Button variant="secondary" onClick={() => setSelectedIncident(null)}>
                Close
              </Button>
            )
          }
        >
          {selectedIncident && (
            <div className="space-y-4">
              <Card>
                <CardBody>
                  <h4 className="font-semibold mb-2">📋 Incident Details</h4>
                  <p className="text-gray-700">{selectedIncident.description}</p>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <h4 className="font-semibold mb-3">📍 Location</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>{selectedIncident.location.address || 'Exact location on map'}</p>
                    <p className="font-mono">
                      {selectedIncident.location.latitude.toFixed(4)}, {selectedIncident.location.longitude.toFixed(4)}
                    </p>
                  </div>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <h4 className="font-semibold mb-2">🎯 Risk Factors</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Severity:</span>
                      <div className="font-semibold">{selectedIncident.severity}/10</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Reported:</span>
                      <div className="text-xs">{formatTimeAgo(selectedIncident.createdAt)}</div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}
        </Modal>

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </Layout>
  );
}
