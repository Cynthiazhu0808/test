import React, { useEffect, useState } from 'react';
import { parkingAPI, StatusResponse } from '../api/parkingAPI';
import './SessionDetail.css';

interface SessionDetailProps {
  plateNumber: string;
  onClose: () => void;
}

export const SessionDetail: React.FC<SessionDetailProps> = ({
  plateNumber,
  onClose,
}) => {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const data = await parkingAPI.getStatus(plateNumber);
        setStatus(data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch status');
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [plateNumber]);

  if (loading) return <div className="session-detail">Loading...</div>;
  if (error) return <div className="session-detail error">{error}</div>;
  if (!status) return <div className="session-detail">No session found</div>;

  const entryTime = new Date(status.entry_time);
  const breakdown = status.rate_breakdown;

  return (
    <div className="session-detail">
      <button className="close-btn" onClick={onClose}>
        ×
      </button>
      <h3>📋 Session Details</h3>

      <div className="detail-section">
        <div className="detail-row">
          <span className="label">Plate Number:</span>
          <span className="value">{status.plate_number}</span>
        </div>
        <div className="detail-row">
          <span className="label">Entry Time:</span>
          <span className="value">{entryTime.toLocaleString()}</span>
        </div>
        <div className="detail-row">
          <span className="label">Elapsed Time:</span>
          <span className="value">
            {status.elapsed_minutes} min ({status.elapsed_hours} hours)
          </span>
        </div>
      </div>

      <div className="detail-section">
        <h4>💰 Fee Breakdown</h4>
        <div className="fee-breakdown">
          {breakdown.tier1Hours > 0 && (
            <div className="fee-tier">
              <span>
                First {breakdown.tier1Hours} hour(s) @ ${breakdown.tier1Rate}
                /hr:
              </span>
              <span>${breakdown.tier1Total.toFixed(2)}</span>
            </div>
          )}
          {breakdown.tier2Hours > 0 && (
            <div className="fee-tier">
              <span>
                Next {breakdown.tier2Hours} hour(s) @ ${breakdown.tier2Rate}
                /hr:
              </span>
              <span>${breakdown.tier2Total.toFixed(2)}</span>
            </div>
          )}
          <div className="fee-total">
            <span>Total Fee:</span>
            <span>${breakdown.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="detail-section">
        <h4>💳 Payment Info</h4>
        <div className="payment-info">
          <div className="payment-row">
            <span className="label">Amount Paid:</span>
            <span className="value">${status.amount_paid.toFixed(2)}</span>
          </div>
          <div className="payment-row">
            <span className="label">Remaining Fee:</span>
            <span className="value remaining">
              ${status.remaining_fee.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
