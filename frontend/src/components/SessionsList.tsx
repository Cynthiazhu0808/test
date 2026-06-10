import React, { useEffect, useState } from 'react';
import { parkingAPI } from '../api/parkingAPI';
import { SessionDetail } from './SessionDetail';
import './SessionsList.css';

interface SessionRow {
  id: number;
  vehicle_id: number;
  parking_lot_id: number;
  plate_number: string;
  entry_time: string;
  elapsed_hours: number;
  current_fee: {
    totalFee: number;
    paidAmount: number;
    remainingFee: number;
  };
  status: string;
}

export const SessionsList: React.FC = () => {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPlate, setSelectedPlate] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const data = await parkingAPI.getSessions();
        setSessions(data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch sessions');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
    const interval = setInterval(fetchSessions, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const filteredSessions = sessions.filter((session) =>
    session.plate_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="sessions-list">
      <h3>🚗 Active Parking Sessions</h3>

      {error && <div className="error-message">{error}</div>}

      <div className="search-box">
        <input
          type="text"
          placeholder="Search by plate number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="loading">Loading sessions...</div>
      ) : filteredSessions.length === 0 ? (
        <div className="empty">
          {sessions.length === 0
            ? 'No active parking sessions'
            : 'No sessions match your search'}
        </div>
      ) : (
        <div className="sessions-table">
          <div className="table-header">
            <div className="col-plate">Plate</div>
            <div className="col-entry">Entry Time</div>
            <div className="col-elapsed">Elapsed</div>
            <div className="col-fee">Total Fee</div>
            <div className="col-paid">Paid</div>
            <div className="col-remaining">Remaining</div>
            <div className="col-action">Action</div>
          </div>
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className="table-row"
              onClick={() => setSelectedPlate(session.plate_number)}
            >
              <div className="col-plate">{session.plate_number}</div>
              <div className="col-entry">
                {new Date(session.entry_time).toLocaleTimeString()}
              </div>
              <div className="col-elapsed">{session.elapsed_hours.toFixed(2)}h</div>
              <div className="col-fee">
                ${session.current_fee.totalFee.toFixed(2)}
              </div>
              <div className="col-paid">
                ${session.current_fee.paidAmount.toFixed(2)}
              </div>
              <div className="col-remaining">
                ${session.current_fee.remainingFee.toFixed(2)}
              </div>
              <div className="col-action">
                <button className="detail-btn">Details</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedPlate && (
        <SessionDetail
          plateNumber={selectedPlate}
          onClose={() => setSelectedPlate(null)}
        />
      )}
    </div>
  );
};
