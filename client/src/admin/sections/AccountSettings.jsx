import { useEffect, useState } from 'react';
import { User, KeyRound, Users, Trash2, Save } from 'lucide-react';
import { apiRequest, setAuthToken } from '../../services/api';

export default function AccountSettings({ notify, onAdminUpdated }) {
  const [profile, setProfile] = useState({ name: '', email: '', role: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [meRes, usersRes] = await Promise.all([
        apiRequest('/api/auth/admin/me'),
        apiRequest('/api/auth/users'),
      ]);
      if (meRes.data) setProfile(meRes.data);
      setUsers(usersRes.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await apiRequest('/api/auth/admin/profile', {
        method: 'PUT',
        body: { name: profile.name, email: profile.email },
      });
      notify('Admin profile updated.');
      if (onAdminUpdated && res.data) onAdminUpdated(res.data);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      notify('New passwords do not match.', 'error');
      return;
    }
    if (passwords.newPassword.length < 8) {
      notify('New password must be at least 8 characters long.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await apiRequest('/api/auth/admin/password', {
        method: 'PUT',
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });
      if (res.token) setAuthToken(res.token);
      notify(res.message || 'Password updated successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Remove this registered user?')) return;
    try {
      await apiRequest(`/api/auth/users/${id}`, { method: 'DELETE' });
      notify('User removed.');
      await load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
        Loading account settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">Admin Account & Registered Users</h2>
        <p className="text-[12.5px] text-slate-500">
          Update administrator profile, change password, and manage registered portal members.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Profile */}
        <form onSubmit={handleSaveProfile} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-[15px]">
            <User size={17} className="text-[#16627a]" />
            Admin Profile
          </div>
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={profile.name || ''}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={profile.email || ''}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[12.5px] font-bold px-4 py-2 rounded-lg disabled:opacity-60"
          >
            <Save size={14} />
            {savingProfile ? 'Saving...' : 'Update Profile'}
          </button>
        </form>

        {/* Password */}
        <form onSubmit={handleChangePassword} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-[15px]">
            <KeyRound size={17} className="text-[#16627a]" />
            Change Password
          </div>
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
          </div>
          <p className="text-[11.5px] leading-relaxed text-slate-500">
            Use at least 8 characters. Changing your password signs out all older sessions, so the
            previous password can no longer be used.
          </p>
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white text-[12.5px] font-bold px-4 py-2 rounded-lg disabled:opacity-60"
          >
            {savingPassword ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </div>

      {/* Registered Users */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Users size={17} className="text-[#16627a]" />
          <h3 className="text-[15px] font-extrabold text-slate-900">
            Registered Portal Members ({users.length})
          </h3>
        </div>
        {users.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-sm">No registered members yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {users.map((u) => (
              <div key={u.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-bold text-slate-900">{u.fullName}</p>
                  <p className="text-[11.5px] text-slate-500">
                    {u.email} • {u.role} {u.organization ? `• ${u.organization}` : ''}
                    {u.regNumber ? ` • NPC: ${u.regNumber}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteUser(u.id)}
                  className="p-1.5 rounded hover:bg-red-50 text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
