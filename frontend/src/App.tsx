import React, { useState } from 'react';
import { CheckInForm } from './components/CheckInForm';
import { CheckOutForm } from './components/CheckOutForm';
import { AvailabilityCard } from './components/AvailabilityCard';
import { SessionsList } from './components/SessionsList';
import './App.css';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleOperationSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🅿️ Parking Lot Management System</h1>
        <p className="subtitle">
          Track vehicles, manage fees, and monitor parking availability
        </p>
      </header>

      <main className="app-main">
        <div className="container">
          {/* Top Section: Forms and Availability */}
          <div className="top-section">
            <div className="forms-container">
              <CheckInForm onSuccess={handleOperationSuccess} />
              <CheckOutForm onSuccess={handleOperationSuccess} />
            </div>
            <div className="availability-container">
              <AvailabilityCard key={refreshKey} />
            </div>
          </div>

          {/* Bottom Section: Active Sessions */}
          <div className="bottom-section">
            <SessionsList key={refreshKey} />
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>
          💰 Pricing: First 2 hours @ $10/hr | After 2 hours @ $5/hr
        </p>
      </footer>
    </div>
  );
}

export default App;
