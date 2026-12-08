import { useEffect, useMemo, useState } from 'react';
import { User, Building, Briefcase, Lock, Activity, Mail, Trash2, Save, AlertCircle, LogOut, Info } from 'lucide-react';
import ProfilePictureUpload from './ProfilePictureUpload';
import PageHeader from './ui/PageHeader';
import PasswordInput from './ui/PasswordInput';
import Loading from './Loading';
import toast from '../utils/toast';
import { API_BASE_URL } from '../services/api';
import { formatDate } from '../utils/format';

const COMPLETENESS_FIELDS = [
  { key: 'name', weight: 20, hint: 'Add name' },
  { key: 'email', weight: 20 },
  { key: 'company', weight: 15, hint: 'Add company' },
  { key: 'title', weight: 15, hint: 'Add job title' },
  { key: 'bio', weight: 15, hint: 'Add bio' },
  { key: 'profile_image', weight: 15, hint: 'Add photo' },
];

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'preferences', label: 'Email', icon: Mail },
  { id: 'danger', label: 'Danger zone', icon: Trash2, danger: true },
];

const DEFAULT_PREFS = { notifications: true, newsletter: true, weekly_digest: false };

async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function Toggle({ checked, onChange, title, description }) {
  return (
    <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-line bg-canvas cursor-pointer hover:border-line-strong transition-colors">
      <div>
        <p className="text-sm font-medium text-fg">{title}</p>
        <p className="text-xs text-muted mt-0.5">{description}</p>
      </div>
      <span className="relative inline-flex flex-shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-raised border border-line peer-checked:bg-brand peer-checked:border-brand transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand/60" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export default function Profile({ onBack, onLogout, onProfileUpdate }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: '', company: '', title: '', bio: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [preferences, setPreferences] = useState(DEFAULT_PREFS);
  const [activities, setActivities] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await request('/api/user/profile');
        setUser(data.user);
        setProfileForm({
          name: data.user.name || '',
          company: data.user.company || '',
          title: data.user.title || '',
          bio: data.user.bio || '',
        });
        setPreferences({ ...DEFAULT_PREFS, ...(data.user.email_preferences || {}) });
      } catch (err) {
        setLoadError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    })();
    request('/api/user/activity-log?limit=10')
      .then((d) => setActivities(d.activities || []))
      .catch(() => {});
  }, []);

  const completeness = useMemo(() => {
    if (!user) return 0;
    return COMPLETENESS_FIELDS.reduce((sum, f) => (user[f.key] && String(user[f.key]).trim() ? sum + f.weight : sum), 0);
  }, [user]);

  const applyUser = (updated) => {
    setUser((prev) => ({ ...prev, ...updated }));
    onProfileUpdate?.(updated);
  };

  const switchTab = (id) => {
    setActiveTab(id);
    setError('');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) return setError('Name is required');
    setSaving(true);
    setError('');
    try {
      const data = await request('/api/user/profile', {
        method: 'PUT',
        body: { ...profileForm, name: profileForm.name.trim(), profile_image: user?.profile_image || '' },
      });
      applyUser(data.user || profileForm);
      toast.success('Profile updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    if (passwordForm.newPassword.length < 6) return setError('New password must be at least 6 characters');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return setError('New passwords do not match');
    setSaving(true);
    try {
      await request('/api/user/change-password', {
        method: 'POST',
        body: { currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword },
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePreferencesSave = async () => {
    setSaving(true);
    setError('');
    try {
      await request('/api/user/preferences', { method: 'PUT', body: preferences });
      toast.success('Email preferences saved');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE') return;
    if (!window.confirm('Are you absolutely sure? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await request('/api/user/account', { method: 'DELETE', body: { confirmation: deleteConfirmation } });
      toast.info('Your account has been deleted');
      onLogout?.();
    } catch (err) {
      setError(err.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading label="Loading profile…" />;

  const isOAuth = user?.oauth_provider === 'google' || !!user?.google_id;
  const missing = COMPLETENESS_FIELDS.filter((f) => f.hint && !(user?.[f.key] && String(user[f.key]).trim()));

  return (
    <div className="min-h-screen bg-canvas">
      <PageHeader
        onBack={onBack}
        title="Account"
        subtitle="Manage your profile and settings"
        actions={
          onLogout && (
            <button onClick={onLogout} className="btn-ghost px-3">
              <LogOut size={16} /> <span className="hidden sm:inline">Log out</span>
            </button>
          )
        }
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loadError ? (
          <div className="alert-error">
            <AlertCircle size={16} className="mt-0.5" /> {loadError}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[280px,1fr] gap-6">
            {/* Sidebar */}
            <aside className="space-y-4">
              <div className="card p-6">
                <ProfilePictureUpload currentUser={user} onProfileUpdate={applyUser} />
                <div className="text-center border-t border-line mt-6 pt-5">
                  <h2 className="text-lg font-bold text-fg">{user?.name}</h2>
                  <p className="text-sm text-muted truncate">{user?.email}</p>
                  {(user?.title || user?.company) && (
                    <p className="text-sm text-brand-soft mt-2">{[user.title, user.company].filter(Boolean).join(' · ')}</p>
                  )}
                  {user?.created_at && (
                    <p className="text-xs text-subtle mt-3">
                      Member since {formatDate(user.created_at, { month: 'short', year: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-fg">Profile strength</p>
                  <span className={`text-sm font-bold ${completeness >= 80 ? 'text-emerald-400' : completeness >= 50 ? 'text-amber-400' : 'text-brand-soft'}`}>
                    {completeness}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-raised overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-brand-2 transition-all duration-500"
                    style={{ width: `${completeness}%` }}
                  />
                </div>
                {missing.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {missing.map((f) => (
                      <span key={f.key} className="text-[11px] px-2 py-0.5 rounded-full bg-raised text-muted">
                        {f.hint}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </aside>

            {/* Main */}
            <section className="card overflow-hidden min-w-0">
              <div role="tablist" className="flex border-b border-line overflow-x-auto scrollbar-none">
                {TABS.map(({ id, label, icon: Icon, danger }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchTab(id)}
                      className={`relative flex items-center gap-2 px-4 sm:px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                        active
                          ? danger
                            ? 'text-red-400'
                            : 'text-fg'
                          : `text-muted ${danger ? 'hover:text-red-400' : 'hover:text-fg'}`
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                      {active && (
                        <span className={`absolute inset-x-3 -bottom-px h-0.5 rounded-full ${danger ? 'bg-red-400' : 'bg-brand'}`} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 sm:p-6">
                {error && (
                  <div className="alert-error mb-5" role="alert">
                    <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                    {error}
                  </div>
                )}

                {activeTab === 'profile' && (
                  <form onSubmit={handleProfileSave} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="pf-name" className="label">Full name</label>
                        <input
                          id="pf-name"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          required
                          className="input"
                        />
                      </div>
                      <div>
                        <label htmlFor="pf-email" className="label">Email</label>
                        <input id="pf-email" type="email" value={user?.email || ''} disabled className="input" />
                        <p className="text-xs text-subtle mt-1.5">Email can’t be changed</p>
                      </div>
                      <div>
                        <label htmlFor="pf-company" className="label flex items-center gap-2">
                          <Building size={14} className="text-muted" /> Company
                        </label>
                        <input
                          id="pf-company"
                          value={profileForm.company}
                          onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                          placeholder="Where you work"
                          className="input"
                        />
                      </div>
                      <div>
                        <label htmlFor="pf-title" className="label flex items-center gap-2">
                          <Briefcase size={14} className="text-muted" /> Job title
                        </label>
                        <input
                          id="pf-title"
                          value={profileForm.title}
                          onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                          placeholder="e.g. Senior QA Engineer"
                          className="input"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="pf-bio" className="label">Bio</label>
                      <textarea
                        id="pf-bio"
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                        placeholder="A line or two about you and what you test"
                        rows={4}
                        maxLength={500}
                        className="input resize-y"
                      />
                      <p className="text-right text-xs text-subtle mt-1 tabular-nums">{profileForm.bio.length}/500</p>
                    </div>
                    <div className="flex justify-end">
                      <button type="submit" disabled={saving} className="btn-primary">
                        <Save size={16} /> {saving ? 'Saving…' : 'Save changes'}
                      </button>
                    </div>
                  </form>
                )}

                {activeTab === 'security' &&
                  (isOAuth ? (
                    <div className="flex items-start gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 p-5">
                      <Info size={20} className="text-sky-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-sky-300 mb-1">Signed in with Google</h3>
                        <p className="text-sm text-muted">Your password is managed by your Google account.</p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handlePasswordChange} className="space-y-5 max-w-md">
                      <div>
                        <label htmlFor="pw-current" className="label">Current password</label>
                        <PasswordInput
                          id="pw-current"
                          autoComplete="current-password"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="pw-new" className="label">New password</label>
                        <PasswordInput
                          id="pw-new"
                          autoComplete="new-password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          required
                        />
                        <p className="text-xs text-subtle mt-1.5">At least 6 characters</p>
                      </div>
                      <div>
                        <label htmlFor="pw-confirm" className="label">Confirm new password</label>
                        <PasswordInput
                          id="pw-confirm"
                          autoComplete="new-password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                          required
                        />
                      </div>
                      <button type="submit" disabled={saving} className="btn-primary">
                        <Lock size={16} /> {saving ? 'Updating…' : 'Update password'}
                      </button>
                    </form>
                  ))}

                {activeTab === 'activity' &&
                  (activities.length === 0 ? (
                    <p className="text-center text-sm text-muted py-10">No activity recorded yet</p>
                  ) : (
                    <ol className="relative border-l border-line ml-2 space-y-5">
                      {activities.map((a) => (
                        <li key={a.id} className="pl-5">
                          <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-brand ring-4 ring-surface" />
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                            <p className="text-sm font-medium text-fg capitalize">{String(a.action || '').replace(/_/g, ' ')}</p>
                            <time className="text-xs text-subtle">
                              {formatDate(a.created_at, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                            </time>
                          </div>
                          {a.description && <p className="text-sm text-muted mt-0.5">{a.description}</p>}
                          {a.ip_address && <p className="text-xs text-subtle mt-0.5">IP {a.ip_address}</p>}
                        </li>
                      ))}
                    </ol>
                  ))}

                {activeTab === 'preferences' && (
                  <div className="space-y-3">
                    <Toggle
                      title="Account notifications"
                      description="Emails about activity on your account"
                      checked={!!preferences.notifications}
                      onChange={(v) => setPreferences({ ...preferences, notifications: v })}
                    />
                    <Toggle
                      title="Newsletter"
                      description="The latest QA articles and product updates"
                      checked={!!preferences.newsletter}
                      onChange={(v) => setPreferences({ ...preferences, newsletter: v })}
                    />
                    <Toggle
                      title="Weekly digest"
                      description="A summary of the week’s top articles"
                      checked={!!preferences.weekly_digest}
                      onChange={(v) => setPreferences({ ...preferences, weekly_digest: v })}
                    />
                    <div className="flex justify-end pt-2">
                      <button onClick={handlePreferencesSave} disabled={saving} className="btn-primary">
                        <Save size={16} /> {saving ? 'Saving…' : 'Save preferences'}
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'danger' && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-5 sm:p-6">
                    <h3 className="text-lg font-semibold text-red-400 mb-1 flex items-center gap-2">
                      <AlertCircle size={18} /> Delete account
                    </h3>
                    <p className="text-sm text-muted mb-5">
                      This permanently deletes your account, bookmarks and comments. There’s no going back.
                    </p>
                    <label htmlFor="del-confirm" className="label">
                      Type <span className="font-mono text-red-400">DELETE</span> to confirm
                    </label>
                    <input
                      id="del-confirm"
                      value={deleteConfirmation}
                      onChange={(e) => setDeleteConfirmation(e.target.value)}
                      placeholder="DELETE"
                      className="input focus:border-red-500 focus:ring-red-500/20 mb-4"
                    />
                    <button
                      onClick={handleDeleteAccount}
                      disabled={deleteConfirmation !== 'DELETE' || deleting}
                      className="btn-danger w-full sm:w-auto"
                    >
                      <Trash2 size={16} /> {deleting ? 'Deleting…' : 'Delete my account'}
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
