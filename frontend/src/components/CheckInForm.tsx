import React, { useState } from 'react';
import { parkingAPI } from '../api/parkingAPI';
import './CheckInForm.css';

interface CheckInFormProps {
  onSuccess: () => void;
}

export const CheckInForm: React.FC<CheckInFormProps> = ({ onSuccess }) => {
  const [plateNumber, setPlateNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!plateNumber.trim()) {
      setError('Please enter a plate number');
      return;
    }

    setLoading(true);
    try {
      await parkingAPI.checkIn(plateNumber);
      setSuccess(`Vehicle ${plateNumber} checked in successfully!`);
      setPlateNumber('');
      setTimeout(() => {
        onSuccess();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="check-in-form">
      <h2>🚗 Check In</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="plate">Plate Number:</label>
          <input
            id="plate"
            type="text"
            value={plateNumber}
            onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
            placeholder="e.g., ABC123"
            disabled={loading}
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Checking In...' : 'Check In'}
        </button>
      </form>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
    </div>
  );
};
