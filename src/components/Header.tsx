import React from 'react';
import { CheckSquare, Timer, History, Download, Bell, BellOff, Calendar } from 'lucide-react';

export type ActiveTab = 'todos' | 'wyd' | 'history' | 'export';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeTodosCount: number;
  isWydActive: boolean;
  notificationPermission: NotificationPermission;
  requestNotificationPermission: () => void;
  onOpenUpcomingModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeTodosCount,
  isWydActive,
  notificationPermission,
  requestNotificationPermission,
  onOpenUpcomingModal
}) => {
  return (
    <header className="glass-panel" style={{ borderRadius: 'var(--radius-lg)', marginBottom: '24px', padding: '16px 20px' }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)'
          }}>
            <Timer size={26} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
              <span className="gradient-text">FocusPulse</span>
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
              Scheduled ToDo & WYD Real-time Logger
            </p>
          </div>
        </div>

        {/* Top Right Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            className="btn btn-secondary"
            onClick={onOpenUpcomingModal}
            title="View Upcoming Scheduled Todos"
            style={{ fontSize: '0.85rem', padding: '8px 14px' }}
          >
            <Calendar size={16} />
            <span>Upcoming</span>
          </button>

          <button
            className={`btn ${notificationPermission === 'granted' ? 'btn-secondary' : 'btn-danger'}`}
            onClick={requestNotificationPermission}
            title={notificationPermission === 'granted' ? 'Notifications Enabled' : 'Enable Web Notifications'}
            style={{ fontSize: '0.85rem', padding: '8px 14px' }}
          >
            {notificationPermission === 'granted' ? (
              <>
                <Bell size={16} color="var(--accent-success)" />
                <span style={{ color: 'var(--accent-success)' }}>Alerts On</span>
              </>
            ) : (
              <>
                <BellOff size={16} />
                <span>Enable Alerts</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <nav style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '8px',
        background: 'rgba(0, 0, 0, 0.25)',
        padding: '6px',
        borderRadius: 'var(--radius-md)'
      }}>
        <button
          className={`btn ${activeTab === 'todos' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('todos')}
          style={{ border: 'none', position: 'relative', padding: '10px 8px' }}
        >
          <CheckSquare size={18} />
          <span>Active ToDo</span>
          {activeTodosCount > 0 && (
            <span style={{
              background: '#ef4444',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '10px',
              marginLeft: '4px'
            }}>
              {activeTodosCount}
            </span>
          )}
        </button>

        <button
          className={`btn ${activeTab === 'wyd' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('wyd')}
          style={{ border: 'none', position: 'relative', padding: '10px 8px' }}
        >
          <Timer size={18} />
          <span>WYD Logger</span>
          {isWydActive && (
            <span style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 10px #10b981',
              display: 'inline-block',
              marginLeft: '4px'
            }} />
          )}
        </button>

        <button
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('history')}
          style={{ border: 'none', padding: '10px 8px' }}
        >
          <History size={18} />
          <span>History</span>
        </button>

        <button
          className={`btn ${activeTab === 'export' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('export')}
          style={{ border: 'none', padding: '10px 8px' }}
        >
          <Download size={18} />
          <span>LLM Export</span>
        </button>
      </nav>
    </header>
  );
};
