import React, { useEffect, useState } from 'react';
import { parkingAPI, Availability } from '../api/parkingAPI';
import './AvailabilityCard.css';

export const AvailabilityCard: React.FC = () => {
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const data = await parkingAPI.getAvailability();
        setAvailability(data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch availability');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
    const interval = setInterval(fetchAvailability, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  if (error) return <div className="availability-card error">{error}</div>;
  if (!availability) return <div className="availability-card">Loading...</div>;

  const occupancyPercentage = availability.occupancyRate.toFixed(1);
  const availabilityPercentage = (100 - availability.occupancyRate).toFixed(1);
  const isFull = availability.available === 0;

  return (
    <div className={`availability-card ${isFull ? 'full' : ''}`}>
      <h3>🅿️ Parking Availability</h3>

      <div className="availability-gauge">
        <div
          className="gauge-filled"
          style={{ width: `${availability.occupancyRate}%` }}
        >
          <span className="gauge-text">
            {occupancyPercentage}% Occupied
          </span>
        </div>
      </div>

      <div className="availability-stats">
        <div className="stat">
          <span className="stat-label">Available Spaces:</span>
          <span className="stat-value available">
            {availability.available} / {availability.capacity}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Occupied Spaces:</span>
          <span className="stat-value occupied">
            {availability.occupied} / {availability.capacity}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Availability:</span>
          <span className="stat-value">
            {availabilityPercentage}%
          </span>
        </div>
      </div>

      {isFull && (
        <div className="full-notice">
          ⚠️ Parking lot is full! No available spaces.
        </div>
      )}
    </div>
  );
};
