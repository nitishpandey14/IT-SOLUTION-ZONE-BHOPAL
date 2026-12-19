import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import apiClient from '../../utils/api';
import AuthShell from '../../components/AuthShell';
import { AlertBanner } from '../../components/ui/AdminUI';

export default function ResetPassword() {
  const { token: paramToken } = useParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(paramToken || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!token.trim()) {
      return setError('Reset token is required.');
    }
    if (password.length < 8) {
      return setError('Password must be at least 8 characters long.');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      await apiClient.patch(`/admin/reset-password/${encodeURIComponent(token.trim())}`, {
        password,
      });
      setMessage('Password reset successfully! Redirecting to sign in...');
      setTimeout(() => navigate('/login', { replace: true }), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset token is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Set a new administrator password using your expiring reset token"
    >
      {message && (
        <div className="mb-5">
          <AlertBanner type="success" message={message} />
        </div>
      )}

      {error && (
        <div className="mb-5">
          <AlertBanner type="error" message={error} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!paramToken && (
          <div>
            <label className="admin-label">Reset Token *</label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              className="admin-input"
            />
          </div>
        )}

        <div>
          <label className="admin-label">New Password * (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            className="admin-input"
          />
        </div>

        <div>
          <label className="admin-label">Confirm Password *</label>
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="admin-input"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="admin-btn-primary w-full py-2.5"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Resetting...
            </>
          ) : (
            'Reset Password'
          )}
        </button>

        <div className="text-center pt-3 border-t border-slate-100">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
