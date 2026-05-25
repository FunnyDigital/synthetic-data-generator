import { useState, useEffect, useRef } from 'react';
import './App.css';
import { 
  generateUser, 
  generateTransactionFunnel, 
  exportToCSV, 
  exportToJSON
} from './lib/generator';
import type {
  User,
  Transaction,
  AppEvent
} from './lib/generator';

function App() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [speed, setSpeed] = useState(1000); // ms per generation
  const timerRef = useRef<number | null>(null);
  
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [allEvents, setAllEvents] = useState<AppEvent[]>([]);

  useEffect(() => {
    if (isGenerating) {
      timerRef.current = window.setInterval(() => {
        const newUser = generateUser();
        const { transaction, events: newEvents } = generateTransactionFunnel(newUser);
        
        setAllUsers(prev => [newUser, ...prev]);
        if (transaction) setAllTransactions(prev => [transaction, ...prev]);
        if (newEvents.length) setAllEvents(prev => [...newEvents, ...prev]);
        
      }, speed);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isGenerating, speed]);

  const handleExportCSV = () => {
    exportToCSV(allUsers, 'dim_users');
    exportToCSV(allTransactions, 'fact_transactions');
    exportToCSV(allEvents, 'fact_app_events');
  };

  const handleExportJSON = () => {
    exportToJSON({
      dim_users: allUsers,
      fact_transactions: allTransactions,
      fact_app_events: allEvents
    }, 'nigerian_payment_dataset');
  };

  // derived stats
  const totalTransactions = allTransactions.length;
  const successCount = allEvents.filter(e => e.step === 'Transaction_Success').length;
  const failCount = allEvents.filter(e => e.step === 'Transaction_Failed').length;
  const successRate = totalTransactions > 0 ? Math.round((successCount / (successCount + failCount)) * 100) || 0 : 0;

  return (
    <div className="app-container">
      <header className="header">
        <div className="title-section">
          <h1>NaijaPay SynthGen</h1>
          <p>Synthetic Dataset Generator for the Nigerian Payment Ecosystem</p>
        </div>
        <div className="controls">
          <div className="speed-control">
            <label>Speed (ms):</label>
            <input 
              type="range" 
              min="100" 
              max="2000" 
              step="100"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
            <span>{speed}ms</span>
          </div>
          <button 
            className={`btn ${isGenerating ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => setIsGenerating(!isGenerating)}
          >
            {isGenerating ? 'Stop Generating' : 'Start Generating'}
          </button>
          <button className="btn btn-secondary" onClick={handleExportCSV} disabled={allUsers.length === 0}>
            Export CSVs
          </button>
          <button className="btn btn-secondary" onClick={handleExportJSON} disabled={allUsers.length === 0}>
            Export JSON
          </button>
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Users</span>
          <span className="stat-value">{allUsers.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Transactions</span>
          <span className="stat-value">{allTransactions.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Events</span>
          <span className="stat-value">{allEvents.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Success Rate</span>
          <span className="stat-value">{successRate}%</span>
        </div>
      </section>

      <div className="dashboard-layout">
        {/* TRANSACTIONS TABLE */}
        <section className="data-section">
          <div className="data-section-header">
            <h2>Live Transactions (fact_transactions)</h2>
          </div>
          <div className="table-container">
            {allTransactions.length === 0 ? (
              <div className="empty-state">No transactions yet. Click Start Generating.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User ID</th>
                    <th>Type</th>
                    <th>Method</th>
                    <th>Amount (NGN)</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Show only last 100 for UI performance */}
                  {allTransactions.slice(0, 100).map(t => (
                    <tr key={t.transaction_id}>
                      <td>{t.transaction_id.slice(0, 8)}...</td>
                      <td>{t.user_id.slice(0, 8)}...</td>
                      <td>{t.transaction_type}</td>
                      <td>{t.payment_method}</td>
                      <td>₦{t.amount.toLocaleString()}</td>
                      <td>{new Date(t.timestamp).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* EVENTS TABLE */}
        <section className="data-section">
          <div className="data-section-header">
            <h2>Live Events (fact_app_events)</h2>
          </div>
          <div className="table-container">
            {allEvents.length === 0 ? (
              <div className="empty-state">No events yet.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Event ID</th>
                    <th>Transaction ID</th>
                    <th>Step</th>
                    <th>Failure Reason</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {allEvents.slice(0, 100).map(e => (
                    <tr key={e.event_id}>
                      <td>{e.event_id.slice(0, 8)}...</td>
                      <td>{e.transaction_id.slice(0, 8)}...</td>
                      <td>
                        <span className={`badge ${
                          e.step === 'Transaction_Success' ? 'badge-success' : 
                          e.step === 'Transaction_Failed' ? 'badge-error' : 'badge-neutral'
                        }`}>
                          {e.step.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>
                        {e.failure_reason ? (
                          <span className="badge badge-error">{e.failure_reason.replace(/_/g, ' ')}</span>
                        ) : '-'}
                      </td>
                      <td>{new Date(e.timestamp).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
        
        {/* USERS TABLE */}
        <section className="data-section">
          <div className="data-section-header">
            <h2>Live Users (dim_users)</h2>
          </div>
          <div className="table-container">
            {allUsers.length === 0 ? (
              <div className="empty-state">No users yet.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Location</th>
                    <th>Channel</th>
                    <th>Age Group</th>
                    <th>Signup Date</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.slice(0, 100).map(u => (
                    <tr key={u.user_id}>
                      <td>{u.user_id.slice(0, 8)}...</td>
                      <td>{u.location}</td>
                      <td>{u.signup_channel}</td>
                      <td>{u.age_group}</td>
                      <td>{new Date(u.signup_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
