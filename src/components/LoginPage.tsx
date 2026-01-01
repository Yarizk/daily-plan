import { useState } from 'react';
import { authApi } from '../services/api';

interface LoginPageProps {
  onLoginSuccess: (email: string) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setError('');

      const { authUrl } = await authApi.getAuthUrl();

      // Open Google OAuth in same window
      window.location.href = authUrl;
    } catch (err) {
      console.error('Login error:', err);
      setError('Failed to initiate login. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-action-primary via-background to-day-planned flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-modal p-8 max-w-md w-full">
        {/* Logo/Title */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold text-text-primary mb-2">
            DayFlow
          </h1>
          <p className="text-text-secondary">
            Your days, captured and planned
          </p>
        </div>

        {/* Features */}
        <div className="space-y-3 mb-8">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-action-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-lg">📅</span>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-text-primary">Visual Calendar</h3>
              <p className="text-xs text-text-secondary">See your month at a glance with color-coded days</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-action-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-lg">✍️</span>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-text-primary">Daily Journaling</h3>
              <p className="text-xs text-text-secondary">Capture your thoughts and track progress</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-action-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-lg">📧</span>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-text-primary">Email Reminders</h3>
              <p className="text-xs text-text-secondary">Get notified via Gmail for important tasks</p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Login Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-3 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>

        {/* Info */}
        <p className="text-xs text-center text-text-secondary mt-6">
          By signing in, you agree to sync your data and receive email reminders via Gmail.
        </p>
      </div>
    </div>
  );
}
