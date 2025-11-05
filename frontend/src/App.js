import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [apiStatus, setApiStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3000';

    fetch(`${apiUrl}/api/status`)
      .then(response => {
        if (!response.ok) {
          throw new Error('API request failed');
        }
        return response.json();
      })
      .then(data => {
        setApiStatus(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>SG Web Application</h1>
        <p>Secure Docker Swarm Deployment</p>

        <div className="status-card">
          <h2>API Status</h2>
          {loading && <p>Loading...</p>}
          {error && <p className="error">Error: {error}</p>}
          {apiStatus && (
            <div className="status-info">
              <p><strong>Message:</strong> {apiStatus.message}</p>
              <p><strong>Version:</strong> {apiStatus.version}</p>
              <p><strong>Timestamp:</strong> {new Date(apiStatus.timestamp).toLocaleString()}</p>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
