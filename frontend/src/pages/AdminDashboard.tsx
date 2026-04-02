import React, { useState, useEffect } from 'react';
import { adminService, analyticsService } from '@/services/apiClient';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Layout } from '@/components/Layout';
import { Modal } from '@/components/ui/Modal';
import { TextArea } from '@/components/ui/Form';
import { PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import ResponderAssignment from '../components/ResponderAssignment';
import LiveMap from '../components/LiveMap';
// Imported the external CSS file
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any[]>([]);
  const [pendingResponders, setPendingResponders] = useState<any[]>([]);
  const [selectedResponder, setSelectedResponder] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [statsData, trendsData, distributionData, respondersData] = await Promise.all([
        adminService.getSystemStats(),
        analyticsService.getTrendData(30),
        analyticsService.getIncidentDistribution(),
        adminService.getPendingResponders(),
      ]);

      setStats(statsData);
      setTrends(trendsData);
      setDistribution(distributionData);
      setPendingResponders(respondersData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  const handleApproveResponder = async (responderId: string) => {
    setLoading(true);
    try {
      await adminService.approveResponder(responderId);
      setPendingResponders((prev) => prev.filter((r) => r.id !== responderId));
      setSelectedResponder(null);
      setToast({ message: 'Responder approved!', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to approve responder', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleRejectResponder = async (responderId: string) => {
    if (!rejectReason.trim()) {
      setToast({ message: 'Please provide a reason for rejection', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      await adminService.rejectResponder(responderId, rejectReason);
      setPendingResponders((prev) => prev.filter((r) => r.id !== responderId));
      setSelectedResponder(null);
      setRejectReason('');
      setToast({ message: 'Responder rejected', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to reject responder', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!stats) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Emergency Command Center</h1>
          <p className="text-gray-600 mt-2">Real-time monitoring and analytics dashboard</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">📊</div>
              <div className="text-sm text-gray-600">Total Incidents</div>
              <div className="text-2xl font-bold text-blue-600">{stats.totalIncidents}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">⏳</div>
              <div className="text-sm text-gray-600">Pending</div>
              <div className="text-2xl font-bold text-yellow-600">{stats.pendingIncidents}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">🚑</div>
              <div className="text-sm text-gray-600">Total Responders</div>
              <div className="text-2xl font-bold text-green-600">{stats.totalResponders}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-sm text-gray-600">Active</div>
              <div className="text-2xl font-bold text-cyan-600">{stats.activeResponders}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl mb-2">⚡</div>
              <div className="text-sm text-gray-600">Avg Response</div>
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(stats.averageResponseTime / 60)}m
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Incidents Trend */}
          <Card>
            <CardHeader title="📈 Incidents Trend (30 days)" />
            <CardBody>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" style={{ fontSize: '0.875rem' }} />
                    <YAxis style={{ fontSize: '0.875rem' }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#FF6B6B"
                      name="Total"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="resolved"
                      stroke="#4ECDC4"
                      name="Resolved"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>

          {/* Incident Distribution */}
          <Card>
            <CardHeader title="🎯 Incident Types Distribution" />
            <CardBody>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={distribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {distribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Responder Management */}
        <Card className={pendingResponders.length > 0 ? 'border-l-4 border-yellow-500' : ''}>
          <CardHeader
            title="🚑 Responder Management"
            subtitle={
              pendingResponders.length > 0
                ? `${pendingResponders.length} pending approvals`
                : 'All responders approved'
            }
          />
          <CardBody className="space-y-3">
            {pendingResponders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">✅ No pending approvals</div>
            ) : (
              pendingResponders.map((responder) => (
                <div key={responder.id} className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold">{responder.name}</h4>
                      <p className="text-sm text-gray-600">{responder.organization}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge>{responder.responderType}</Badge>
                        <Badge variant="warning">Pending</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleApproveResponder(responder.id)}
                        loading={loading}
                      >
                        ✅ Approve
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setSelectedResponder(responder)}
                      >
                        ❌ Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        {/* System Status */}
        <Card>
          <CardHeader title="🔧 System Status" />
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="text-2xl">⚡</div>
                <div>
                  <p className="text-sm text-gray-600">API Status</p>
                  <Badge variant="success">Healthy</Badge>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-2xl">🗄️</div>
                <div>
                  <p className="text-sm text-gray-600">Database Status</p>
                  <Badge variant="success">Healthy</Badge>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-2xl">🔗</div>
                <div>
                  <p className="text-sm text-gray-600">WebSocket</p>
                  <Badge variant="success">Connected</Badge>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Rejection Modal */}
        <Modal
          open={!!selectedResponder && rejectReason === ''}
          title="Reject Responder"
          onClose={() => {
            setSelectedResponder(null);
            setRejectReason('');
          }}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  setSelectedResponder(null);
                  setRejectReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => handleRejectResponder(selectedResponder?.id)}
                loading={loading}
              >
                Confirm Rejection
              </Button>
            </>
          }
        >
          {selectedResponder && (
            <div className="space-y-4">
              <p className="text-gray-700">
                Are you sure you want to reject <strong>{selectedResponder.name}</strong>?
              </p>
              <TextArea
                label="Reject Reason"
                value={rejectReason}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRejectReason(e.target.value)}
                rows={4}
                required
              />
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

        <div className="dashboard-section">
          <ResponderAssignment />
        </div>
        <div className="dashboard-section bg-gray-800 p-4 rounded shadow">
          <h2 className="text-xl font-semibold mb-4">Live Command Map</h2>
          <div className="chart-container">
            <LiveMap />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
