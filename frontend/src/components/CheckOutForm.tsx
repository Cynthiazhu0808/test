import React, { useState } from 'react';
import { parkingAPI } from '../api/parkingAPI';
import './CheckOutForm.css';

interface CheckOutFormProps {
  onSuccess: () => void;
}

export const CheckOutForm: React.FC<CheckOutFormProps> = ({ onSuccess }) => {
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
      const result = await parkingAPI.checkOut(plateNumber);
      setSuccess(
        `Vehicle ${plateNumber} checked out. Total fee: $${result.session.remaining_fee}`
      );
      setPlateNumber('');
      setTimeout(() => {
        onSuccess();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="check-out-form">
      <h2>🚪 Check Out</h2>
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
          {loading ? 'Checking Out...' : 'Check Out'}
        </button>
      </form>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
    </div>
  );
};
