import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AuthShell from '../../components/AuthShell';
import { AlertBanner } from '../../components/ui/AdminUI';

export default function SetupAdmin() {
  const { isAuthenticated, setupStatus, checkSetupStatus, setupInitialAdmin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    setupToken: '',
  });
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    checkSetupStatus().finally(() => setChecking(false));
  }, [checkSetupStatus]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-3 text-sm text-primary font-medium shadow-sm">
          <Loader2 className="w-5 h-5 animate-spin text-accent" />
          Checking system setup status...
        </div>
      </div>
    );
  }

  if (setupStatus.exists) {
    return (
      <AuthShell
        title="Setup Already Completed"
        subtitle="An administrator account is already registered"
      >
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            One-time initial admin creation has been permanently disabled for security.
          </p>
          <Link to="/login" className="admin-btn-primary w-full py-2.5">
            <ArrowLeft className="w-4 h-4" />
            Go to Admin Login
          </Link>
        </div>
      </AuthShell>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 8) {
      return setError('Password must be at least 8 characters long.');
    }
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      await setupInitialAdmin({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        setupToken: formData.setupToken.trim() || undefined,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete initial admin setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="One-Time Admin Setup"
      subtitle="Create the primary administrator account"
    >
      {error && (
        <div className="mb-4">
          <AlertBanner type="error" message={error} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="admin-label">Full Name *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
            placeholder="Administrator Name"
            className="admin-input"
          />
        </div>

        <div>
          <label className="admin-label">Admin Email *</label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
            placeholder="admin@itsolutionzonebpl.org"
            className="admin-input"
          />
        </div>

        <div>
          <label className="admin-label">Password * (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={formData.password}
            onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
            placeholder="Strong password"
            className="admin-input"
          />
        </div>

        <div>
          <label className="admin-label">Confirm Password *</label>
          <input
            type="password"
            required
            minLength={8}
            value={formData.confirmPassword}
            onChange={(e) => setFormData((p) => ({ ...p, confirmPassword: e.target.value }))}
            placeholder="Re-enter password"
            className="admin-input"
          />
        </div>

        {setupStatus.requiresSetupToken && (
          <div>
            <label className="admin-label">Setup Security Token *</label>
            <input
              type="password"
              required
              value={formData.setupToken}
              onChange={(e) => setFormData((p) => ({ ...p, setupToken: e.target.value }))}
              placeholder="Enter ADMIN_SETUP_TOKEN from server env"
              className="admin-input"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="admin-btn-primary w-full py-2.5"
        >
          {loading ? 'Creating Administrator...' : 'Complete Initial Setup'}
        </button>

        <div className="text-center pt-2 border-t border-slate-100">
          <Link to="/login" className="text-xs font-semibold text-accent hover:underline">
            Back to Sign In
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
