import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AuthShell from '../../components/AuthShell';
import { AlertBanner } from '../../components/ui/AdminUI';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated, setupStatus } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Sign in to Admin Console"
      subtitle="Enter your administrator credentials to continue"
    >
      {setupStatus.checked && !setupStatus.exists && (
        <div className="mb-5 bg-blue-50 border border-blue-200 rounded-lg p-3.5 text-xs text-blue-900 space-y-1.5">
          <p className="font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-accent" />
            Initial Setup Required
          </p>
          <p>No administrator account exists yet. Complete one-time setup first.</p>
          <Link
            to="/setup-admin"
            className="inline-block font-bold text-accent hover:underline"
          >
            Create First Admin Account &rarr;
          </Link>
        </div>
      )}

      {error && (
        <div className="mb-5">
          <AlertBanner type="error" message={error} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="admin-label">
            Admin Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@itsolutionzonebpl.org"
              className="admin-input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="admin-label">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="admin-input pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="admin-btn-primary w-full py-2.5 mt-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </button>

        <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100">
          <Link to="/forgot-password" className="font-semibold text-accent hover:underline">
            Forgot Password?
          </Link>
          {setupStatus.checked && !setupStatus.exists && (
            <Link to="/setup-admin" className="font-semibold text-primary hover:underline">
              Initial Admin Setup
            </Link>
          )}
        </div>
      </form>
    </AuthShell>
  );
}
