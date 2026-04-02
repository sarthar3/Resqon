import { useState, useEffect } from 'react';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface SOS {
  id: number;
  citizen_id: number;
  incident_type: string;
  description: string;
  photo_url: string | null;
  location_lat: number;
  location_lon: number;
  fraud_score: number;
  is_verified: boolean;
  status: string;
  timestamp: string;
}

export default function AdminSosReview() {
  const [pendingSOS, setPendingSOS] = useState<SOS[]>([]);
  const [selectedSOS, setSelectedSOS] = useState<SOS | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPendingSOS();
  }, []);

  const fetchPendingSOS = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/incidents/admin/pending_review', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch pending SOS');
      const data = await response.json();
      setPendingSOS(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSOS = (sos: SOS) => {
    setSelectedSOS(sos);
    setReviewNotes('');
    setShowModal(true);
  };

  const submitReview = async (isValid: boolean) => {
    if (!selectedSOS) return;
    if (!reviewNotes.trim() || reviewNotes.length < 5) {
      alert('Please enter review notes (minimum 5 characters)');
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(
        `/api/incidents/admin/verify_sos/${selectedSOS.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            is_valid: isValid,
            notes: reviewNotes
          })
        }
      );

      if (!response.ok) throw new Error('Failed to submit review');

      setPendingSOS(pendingSOS.filter(s => s.id !== selectedSOS.id));
      setShowModal(false);
      alert(
        isValid
          ? '✅ SOS approved and alert sent to responders'
          : '❌ SOS marked as fake'
      );
    } catch (err) {
      alert('Error: ' + (err as Error).message);
    }
  };

  const getFraudRiskLevel = (score: number) => {
    if (score >= 80) return { label: 'CRITICAL', color: 'text-red-600', bg: 'bg-red-50' };
    if (score >= 60) return { label: 'HIGH', color: 'text-orange-600', bg: 'bg-orange-50' };
    return { label: 'MEDIUM', color: 'text-yellow-600', bg: 'bg-yellow-50' };
  };

  const getIncidentIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      Fire: '🔥',
      Accident: '🚗',
      Medical: '🏥',
      Flood: '💧',
      Crime: '🚔'
    };
    return icons[type] || '📍';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">🔍 SOS Review Panel</h1>
          <p className="text-gray-600 mt-2">
            Review and process suspicious emergency reports
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading pending SOS requests...</p>
          </div>
        )}

        {/* Stats */}
        {!loading && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <Card>
              <CardBody>
                <div className="text-3xl font-bold text-red-600">
                  {pendingSOS.length}
                </div>
                <p className="text-gray-600 text-sm">Pending Review</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <div className="text-3xl font-bold text-orange-600">
                  {pendingSOS.filter(s => s.fraud_score >= 70).length}
                </div>
                <p className="text-gray-600 text-sm">High Risk</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <div className="text-3xl font-bold text-blue-600">
                  {pendingSOS.filter(s => s.fraud_score < 70).length}
                </div>
                <p className="text-gray-600 text-sm">Review Later</p>
              </CardBody>
            </Card>
          </div>
        )}

        {/* SOS List */}
        <div className="space-y-4">
          {!loading && pendingSOS.length === 0 ? (
            <Card>
              <CardBody className="text-center py-12">
                <p className="text-gray-600">✅ No pending SOS requests to review</p>
              </CardBody>
            </Card>
          ) : (
            pendingSOS.map((sos) => {
              const riskLevel = getFraudRiskLevel(sos.fraud_score);
              return (
                <Card key={sos.id} className={riskLevel.bg}>
                  <CardBody>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-3xl">
                            {getIncidentIcon(sos.incident_type)}
                          </span>
                          <div>
                            <h3 className="font-bold text-lg">
                              SOS #{sos.id} - {sos.incident_type}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {new Date(sos.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <p className="text-gray-700 mb-3">{sos.description}</p>

                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Location:</span>
                            <p className="font-mono">
                              {sos.location_lat.toFixed(4)}, {sos.location_lon.toFixed(4)}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Status:</span>
                            <p className="font-semibold">{sos.status}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Photo:</span>
                            <p>
                              {sos.photo_url ? '✅ Attached' : '❌ None (risk factor)'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3">
                        <div className={`px-4 py-2 rounded font-bold ${riskLevel.color}`}>
                          Fraud Risk: {sos.fraud_score.toFixed(1)}%
                          <br />
                          <span className="text-xs">{riskLevel.label}</span>
                        </div>

                        <Button
                          onClick={() => handleReviewSOS(sos)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Review SOS
                        </Button>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* Review Modal */}
      {showModal && selectedSOS && (
        <Modal
          open={showModal}
          onClose={() => setShowModal(false)}
          title={`Review SOS #${selectedSOS.id}`}
        >
          <div className="space-y-4">
            {/* SOS Details */}
            <div className="bg-gray-50 p-4 rounded">
              <h4 className="font-semibold mb-2">SOS Details</h4>
              <div className="text-sm space-y-1">
                <p>
                  <strong>Type:</strong> {selectedSOS.incident_type}
                </p>
                <p>
                  <strong>Description:</strong> {selectedSOS.description}
                </p>
                <p>
                  <strong>Fraud Score:</strong> {selectedSOS.fraud_score.toFixed(1)}%
                </p>
                <p>
                  <strong>Location:</strong> {selectedSOS.location_lat.toFixed(4)},{' '}
                  {selectedSOS.location_lon.toFixed(4)}
                </p>
                <p>
                  <strong>Photo:</strong>{' '}
                  {selectedSOS.photo_url ? '✅ Attached' : '❌ None'}
                </p>
              </div>
            </div>

            {/* Review Notes */}
            <div>
              <label className="block font-semibold mb-2">Review Notes *</label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="w-full border rounded p-2 text-sm"
                rows={4}
                placeholder="Enter your admin review notes here..."
              />
            </div>

            {/* Risk Analysis */}
            <div className="bg-yellow-50 p-3 rounded text-sm text-yellow-700">
              <strong>⚠️ Risk Factors:</strong>
              <ul className="list-disc list-inside mt-1">
                {selectedSOS.fraud_score >= 30 && <li>High fraud score</li>}
                {!selectedSOS.photo_url && <li>No photo evidence</li>}
                {selectedSOS.description.length < 20 && <li>Vague description</li>}
                <li>Requires manual verification</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => submitReview(true)}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                ✅ Approve SOS
              </Button>
              <Button
                onClick={() => submitReview(false)}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                ❌ Mark as Fake
              </Button>
              <Button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-400 hover:bg-gray-500"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
