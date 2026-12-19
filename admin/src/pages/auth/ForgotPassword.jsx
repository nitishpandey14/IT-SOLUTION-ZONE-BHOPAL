import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import apiClient from '../../utils/api';
import AuthShell from '../../components/AuthShell';
import { AlertBanner } from '../../components/ui/AdminUI';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const res = await apiClient.post('/admin/forgot-password', { email: email.trim() });
      setMessage(
        res.data?.message ||
          'If an administrator account exists for that email, password reset instructions have been issued.'
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process reset request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot Password"
      subtitle="Enter your registered administrator email to receive reset instructions"
    >
      {message && (
        <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-lg text-xs space-y-2">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
          <Link
            to="/reset-password"
            className="inline-block font-bold text-emerald-900 underline"
          >
            Already have a reset token? Enter it here &rarr;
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
          <label htmlFor="forgot-email" className="admin-label">
            Registered Email
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@itsolutionzonebpl.org"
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
              <Loader2 className="w-4 h-4 animate-spin" /> Processing...
            </>
          ) : (
            'Send Reset Instructions'
          )}
        </button>

        <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
          <Link to="/reset-password" className="font-semibold text-slate-600 hover:text-primary">
            Enter Reset Token
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
