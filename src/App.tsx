import { useState, useEffect } from 'react';
import { DashboardLayout } from './components/DashboardLayout';
import { FloatingLoginModal } from './components/FloatingLoginModal';
import { ReminderBar } from './components/ReminderBar';
import { Clock } from './components/Clock';
import { authApi, syncApi } from './services/api';
import { useDayFlowStore } from './store/useDayFlowStore';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [syncError, setSyncError] = useState('');

  const dayEntries = useDayFlowStore((state) => state.dayEntries);
  const generalToDos = useDayFlowStore((state) => state.generalToDos);
  const routines = useDayFlowStore((state) => state.routines);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();

    // Check for auth callback
    const params = new URLSearchParams(window.location.search);
    if (params.get('auth') === 'success') {
      window.history.replaceState({}, '', window.location.pathname);
      checkAuth();
    }
  }, []);

  // Auto-sync to backend every 30 seconds (only if authenticated)
  useEffect(() => {
    if (!isAuthenticated) return;

    const syncInterval = setInterval(() => {
      syncToBackend();
    }, 30000); // 30 seconds

    // Initial sync on auth
    syncToBackend();

    return () => clearInterval(syncInterval);
  }, [isAuthenticated, dayEntries, generalToDos, routines]);

  const checkAuth = async () => {
    try {
      const status = await authApi.getStatus();
      setIsAuthenticated(status.authenticated);
      if (status.authenticated) {
        setUserEmail(status.email);
        await syncFromBackend();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const syncToBackend = async () => {
    if (isSyncing || !isAuthenticated) return;

    try {
      setIsSyncing(true);
      setSyncError('');
      await syncApi.upload({ dayEntries, generalToDos, routines });
      console.log('✅ Data synced to backend');
    } catch (error: any) {
      console.error('❌ Sync to backend failed:', error);
      setSyncError(error.message || 'Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const syncFromBackend = async () => {
    try {
      const data = await syncApi.download();
      console.log('✅ Data loaded from backend:', data);
      // TODO: Merge data with local state
    } catch (error) {
      console.error('❌ Sync from backend failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
      setIsAuthenticated(false);
      setUserEmail('');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleManualSync = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    } else {
      syncToBackend();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-action-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading DayFlow...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-day-empty-border">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="DayFlow Logo" className="w-10 h-10" />
            <h1 className="text-2xl font-display font-bold text-text-primary">
              DayFlow
            </h1>
            <span className="text-sm text-text-secondary">
              Your days, captured and planned
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Clock */}
            <Clock />
            {/* Sync Button */}
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-action-primary text-white rounded-lg hover:bg-action-hover transition-colors disabled:opacity-50"
              title={isAuthenticated ? 'Sync to cloud' : 'Login to sync'}
            >
              {isSyncing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Syncing...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>{isAuthenticated ? 'Sync' : 'Login to Sync'}</span>
                </>
              )}
            </button>

            {/* User Info or Login Button */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                <div className="w-6 h-6 bg-action-primary text-white rounded-full flex items-center justify-center text-xs font-bold">
                  {userEmail.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-gray-700">{userEmail}</span>
                <button
                  onClick={handleLogout}
                  className="ml-2 text-xs text-gray-500 hover:text-gray-700"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 hover:border-gray-400 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Sync Status/Error Bar */}
        {syncError && (
          <div className="bg-red-50 border-t border-red-200 px-4 py-2 text-sm text-red-700 flex items-center justify-between">
            <span>⚠️ Sync failed: {syncError}</span>
            <button
              onClick={() => setSyncError('')}
              className="text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        )}

        {!isAuthenticated && (
          <div className="bg-blue-50 border-t border-blue-200 px-4 py-2 text-sm text-blue-700 flex items-center justify-between">
            <span>💡 You're using DayFlow offline. <button onClick={() => setShowLoginModal(true)} className="underline font-medium">Sign in</button> to enable cloud sync and email reminders.</span>
            <button onClick={() => {}} className="text-blue-500 hover:text-blue-700">ℹ️</button>
          </div>
        )}
      </header>

      {/* Reminder Bar */}
      <ReminderBar />

      {/* Main Dashboard */}
      <main>
        <DashboardLayout />
      </main>

      {/* Floating Login Modal */}
      <FloatingLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={(email) => {
          setUserEmail(email);
          setIsAuthenticated(true);
          setShowLoginModal(false);
        }}
      />
    </div>
  );
}

export default App;
