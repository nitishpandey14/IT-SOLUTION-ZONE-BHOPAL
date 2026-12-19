import { useEffect, useState } from 'react';
import { UserCircle, KeyRound, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, AlertBanner } from '../../components/ui/AdminUI';

export default function Profile() {
  const { admin, updateProfile, changePassword } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (admin) {
      setProfileForm({
        name: admin.name || '',
        email: admin.email || '',
        phone: admin.phone || '',
        designation: admin.designation || '',
      });
    }
  }, [admin]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage('');
    setProfileError('');
    try {
      await updateProfile(profileForm);
      setProfileMessage('Admin profile updated successfully.');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordError('');

    if (passwordForm.newPassword.length < 8) {
      return setPasswordError('New password must be at least 8 characters.');
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return setPasswordError('New password and confirmation do not match.');
    }

    setPasswordSaving(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordMessage('Password changed successfully.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Admin Profile & Security"
        subtitle="Manage your administrator identity and account password"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Profile Card */}
        <form onSubmit={handleProfileSubmit} className="admin-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserCircle className="w-5 h-5 text-accent" />
            <h4 className="font-bold text-slate-900">Administrator Profile</h4>
          </div>

          <AlertBanner type="success" message={profileMessage} />
          <AlertBanner type="error" message={profileError} />

          <div>
            <label className="admin-label">Full Name *</label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Email Address *</label>
            <input
              type="email"
              required
              value={profileForm.email}
              onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Phone</label>
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91 ..."
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Designation</label>
            <input
              type="text"
              value={profileForm.designation}
              onChange={(e) => setProfileForm((p) => ({ ...p, designation: e.target.value }))}
              placeholder="e.g., Managing Director"
              className="admin-input"
            />
          </div>

          <button type="submit" disabled={profileSaving} className="admin-btn-primary w-full py-2.5">
            {profileSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Updating Profile...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Profile
              </>
            )}
          </button>
        </form>

        {/* Change Password Card */}
        <form onSubmit={handlePasswordSubmit} className="admin-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <KeyRound className="w-5 h-5 text-accent" />
            <h4 className="font-bold text-slate-900">Change Password</h4>
          </div>

          <AlertBanner type="success" message={passwordMessage} />
          <AlertBanner type="error" message={passwordError} />

          <div>
            <label className="admin-label">Current Password *</label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">New Password * (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Confirm New Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              className="admin-input"
            />
          </div>

          <button type="submit" disabled={passwordSaving} className="admin-btn-primary w-full py-2.5">
            {passwordSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Updating Password...
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" /> Update Password
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
