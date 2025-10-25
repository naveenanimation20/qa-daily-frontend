import { useState, useEffect } from 'react';
import { User, Building, Briefcase, Lock, Activity, Mail, Trash2, ArrowLeft, Save, AlertCircle } from 'lucide-react';
import ProfilePictureUpload from './ProfilePictureUpload';


export default function Profile({ onBack }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const [profileCompleteness, setProfileCompleteness] = useState(0);
    

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: '',
    company: '',
    title: '',
    bio: '',
    profile_image: ''
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Preferences state
  const [preferences, setPreferences] = useState({
    notifications: true,
    newsletter: true,
    weekly_digest: false
  });

  // Activity log state
  const [activities, setActivities] = useState([]);

  // Delete account state
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const BACKEND_URL = import.meta.env.VITE_API_URL || 'https://qa-daily-backend-production-95b9.up.railway.app';
  const token = localStorage.getItem('token');

  // ✅ Calculate profile completeness
  const calculateProfileCompleteness = (userData) => {
    const fields = [
      { key: 'name', weight: 20 },
      { key: 'email', weight: 20 },
      { key: 'company', weight: 15 },
      { key: 'title', weight: 15 },
      { key: 'bio', weight: 15 },
      { key: 'profile_image', weight: 15 }
    ];

    let completeness = 0;

    fields.forEach(field => {
      const value = userData[field.key];
      if (value && value.toString().trim() !== '') {
        completeness += field.weight;
      }
    });

    return Math.round(completeness);
  };

  // Fetch user profile
  useEffect(() => {
    fetchProfile();
    fetchActivityLog();
  }, []);

  // ✅ Update completeness whenever user data changes
  useEffect(() => {
    if (user) {
      const completeness = calculateProfileCompleteness(user);
      setProfileCompleteness(completeness);
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        setProfileForm({
          name: data.user.name || '',
          company: data.user.company || '',
          title: data.user.title || '',
          bio: data.user.bio || '',
          profile_image: data.user.profile_image || ''
        });
        setPreferences(data.user.email_preferences || {
          notifications: true,
          newsletter: true,
          weekly_digest: false
        });
      } else {
        setError(data.error || 'Failed to fetch profile');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityLog = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/user/activity-log?limit=10`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (response.ok) {
        setActivities(data.activities || []);
      }
    } catch (err) {
      console.error('Failed to fetch activity log:', err);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${BACKEND_URL}/api/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });

      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        setSuccess('Profile updated successfully!');
        // Update localStorage user
        const currentUser = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...currentUser, ...data.user }));
      } else {
        setError(data.error || 'Failed to update profile');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match');
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/user/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess('Password changed successfully!');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        setError(data.error || 'Failed to change password');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setSaving(false);
    }
  };

  const handlePreferencesUpdate = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${BACKEND_URL}/api/user/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(preferences)
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess('Preferences updated successfully!');
      } else {
        setError(data.error || 'Failed to update preferences');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE') {
      setError('Please type DELETE to confirm');
      return;
    }

    if (!deletePassword) {
      setError('Password is required to delete your account');
      return;
    }

    if (!window.confirm('Are you absolutely sure? This cannot be undone!')) {
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/user/delete-account`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          password: deletePassword
        })
      });

      const data = await response.json();
      if (response.ok) {
        // Clear localStorage and redirect to login
        localStorage.clear();
        window.location.reload();
      } else {
        setError(data.error || 'Failed to delete account');
        setSaving(false);
      }
    } catch (err) {
      setError('Failed to connect to server');
      setSaving(false);
    }
  };

  // Handle profile picture update callback
  const handleProfilePictureUpdate = (updatedUser) => {
    setUser(updatedUser);
    setProfileForm(prev => ({
      ...prev,
      profile_image: updatedUser.profile_image
    }));
    
    // Update localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    localStorage.setItem('user', JSON.stringify({ ...currentUser, ...updatedUser }));
  };

  const getInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E1217] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#667eea] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#7D8590]">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E1217] text-white">
      {/* Header */}
      <div className="bg-[#161B22] border-b border-[#21262D]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-[#21262D] rounded-lg transition-colors"
            >
              <ArrowLeft size={20} className="text-[#7D8590]" />
            </button>
            <h1 className="text-2xl font-bold">My Profile</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Profile Completeness Card */}
          <div className="lg:col-span-4 bg-[#161B22] rounded-xl border border-[#21262D] p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold">Profile Completeness</h2>
              <span className={`font-bold ${
                profileCompleteness >= 80 ? 'text-green-400' : 
                profileCompleteness >= 50 ? 'text-yellow-400' : 
                'text-[#667eea]'
              }`}>
                {profileCompleteness}%
              </span>
            </div>
            <p className="text-[#7D8590] text-sm mb-3">
              Complete your profile to get personalized content recommendations
            </p>
            <div className="w-full bg-[#21262D] rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-[#667eea] to-[#764ba2] h-2 rounded-full transition-all duration-500" 
                style={{ width: `${profileCompleteness}%` }}
              ></div>
            </div>
            
            {/* ✅ Show missing fields */}
            {profileCompleteness < 100 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {!user?.name && (
                  <span className="text-xs px-3 py-1 bg-[#21262D] text-[#7D8590] rounded-full">
                    Add name
                  </span>
                )}
                {!user?.company && (
                  <span className="text-xs px-3 py-1 bg-[#21262D] text-[#7D8590] rounded-full">
                    Add company
                  </span>
                )}
                {!user?.title && (
                  <span className="text-xs px-3 py-1 bg-[#21262D] text-[#7D8590] rounded-full">
                    Add job title
                  </span>
                )}
                {!user?.bio && (
                  <span className="text-xs px-3 py-1 bg-[#21262D] text-[#7D8590] rounded-full">
                    Add bio
                  </span>
                )}
                {!user?.profile_image && (
                  <span className="text-xs px-3 py-1 bg-[#21262D] text-[#7D8590] rounded-full">
                    Add profile picture
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Sidebar - Profile Picture & Quick Info */}
          <div className="lg:col-span-1">
            <div className="bg-[#161B22] rounded-xl border border-[#21262D] p-6 space-y-6 sticky top-6">
              {/* Profile Picture Upload Component */}
              <ProfilePictureUpload
                currentUser={user}
                onProfileUpdate={handleProfilePictureUpdate}
                backendUrl={BACKEND_URL}
              />

              {/* User Info */}
              <div className="text-center border-t border-[#21262D] pt-6">
                <h2 className="text-xl font-bold text-[#E1E7EF]">{user?.name}</h2>
                <p className="text-[#7D8590] text-sm mt-1">{user?.email}</p>
                {user?.title && (
                  <p className="text-[#667eea] text-sm mt-2">{user.title}</p>
                )}
                {user?.company && (
                  <p className="text-[#7D8590] text-xs mt-1">{user.company}</p>
                )}
              </div>

              {/* Quick Stats */}
              <div className="border-t border-[#21262D] pt-6 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[#7D8590] text-sm">Member since</span>
                  <span className="text-[#E1E7EF] text-sm font-medium">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* Alerts */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-xl mb-4">
                {success}
              </div>
            )}

            {/* Tabs */}
            <div className="bg-[#161B22] rounded-xl border border-[#21262D] overflow-hidden">
              {/* Tab Navigation */}
              <div className="flex border-b border-[#21262D] overflow-x-auto">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'profile'
                      ? 'text-[#667eea] border-b-2 border-[#667eea] bg-[#667eea]/5'
                      : 'text-[#7D8590] hover:text-[#E1E7EF] hover:bg-[#21262D]'
                  }`}
                >
                  <User size={18} />
                  Profile
                </button>
                <button
                  onClick={() => setActiveTab('security')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'security'
                      ? 'text-[#667eea] border-b-2 border-[#667eea] bg-[#667eea]/5'
                      : 'text-[#7D8590] hover:text-[#E1E7EF] hover:bg-[#21262D]'
                  }`}
                >
                  <Lock size={18} />
                  Security
                </button>
                <button
                  onClick={() => setActiveTab('activity')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'activity'
                      ? 'text-[#667eea] border-b-2 border-[#667eea] bg-[#667eea]/5'
                      : 'text-[#7D8590] hover:text-[#E1E7EF] hover:bg-[#21262D]'
                  }`}
                >
                  <Activity size={18} />
                  Activity
                </button>
                <button
                  onClick={() => setActiveTab('preferences')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'preferences'
                      ? 'text-[#667eea] border-b-2 border-[#667eea] bg-[#667eea]/5'
                      : 'text-[#7D8590] hover:text-[#E1E7EF] hover:bg-[#21262D]'
                  }`}
                >
                  <Mail size={18} />
                  Preferences
                </button>
                <button
                  onClick={() => setActiveTab('danger')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'danger'
                      ? 'text-red-400 border-b-2 border-red-400 bg-red-500/5'
                      : 'text-[#7D8590] hover:text-red-400 hover:bg-[#21262D]'
                  }`}
                >
                  <Trash2 size={18} />
                  Danger Zone
                </button>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {/* Profile Tab */}
                {activeTab === 'profile' && (
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          required
                          className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea]"
                        />
                      </div>

                      <div>
                        <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                          value={user?.email}
                          disabled
                          className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#7D8590] cursor-not-allowed"
                        />
                        <p className="text-[#7D8590] text-xs mt-1">Email cannot be changed</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                          <Building className="inline mr-2" size={16} />
                          Company
                        </label>
                        <input
                          type="text"
                          value={profileForm.company}
                          onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                          placeholder="Your company name"
                          className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea]"
                        />
                      </div>

                      <div>
                        <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                          <Briefcase className="inline mr-2" size={16} />
                          Job Title
                        </label>
                        <input
                          type="text"
                          value={profileForm.title}
                          onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                          placeholder="e.g. Senior QA Engineer"
                          className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                        Bio
                      </label>
                      <textarea
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                        placeholder="Tell us about yourself..."
                        rows="4"
                        className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full py-3 px-6 bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:from-[#5568d3] hover:to-[#6a4291] text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Save size={20} />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                  <form onSubmit={handlePasswordChange} className="space-y-6">
                    <p className="text-[#7D8590] text-sm mb-4">
                      Update your password to keep your account secure
                    </p>

                    {!user?.google_id && (
                      <div>
                        <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                          Current Password
                        </label>
                        <input
                          type="password"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                          required
                          className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        minLength="6"
                        required
                        className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea]"
                      />
                      <p className="text-[#7D8590] text-xs mt-1">At least 6 characters</p>
                    </div>

                    <div>
                      <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        minLength="6"
                        required
                        className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full py-3 px-6 bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:from-[#5568d3] hover:to-[#6a4291] text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Lock size={20} />
                      {saving ? 'Changing...' : 'Change Password'}
                    </button>
                  </form>
                )}

                {/* Activity Tab */}
                {activeTab === 'activity' && (
                  <div className="space-y-4">
                    <p className="text-[#7D8590] text-sm mb-4">
                      Recent account activity and login history
                    </p>

                    {activities.length === 0 ? (
                      <div className="text-center py-8 text-[#7D8590]">
                        No activity recorded yet
                      </div>
                    ) : (
                      activities.map((activity) => (
                        <div
                          key={activity.id}
                          className="bg-[#0E1217] border border-[#30363D] rounded-lg p-4 flex items-start justify-between"
                        >
                          <div>
                            <h3 className="text-[#E1E7EF] font-medium capitalize">
                              {activity.action.replace(/_/g, ' ')}
                            </h3>
                            {activity.description && (
                              <p className="text-[#7D8590] text-sm mt-1">{activity.description}</p>
                            )}
                            {activity.ip_address && (
                              <p className="text-[#7D8590] text-xs mt-1">IP: {activity.ip_address}</p>
                            )}
                          </div>
                          <span className="text-[#7D8590] text-xs whitespace-nowrap">
                            {new Date(activity.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Preferences Tab */}
                {activeTab === 'preferences' && (
                  <div className="space-y-6">
                    <p className="text-[#7D8590] text-sm mb-4">
                      Manage your email notifications and preferences
                    </p>

                    <div className="space-y-4">
                      <label className="flex items-center justify-between p-4 bg-[#0E1217] border border-[#30363D] rounded-lg cursor-pointer hover:border-[#667eea] transition-colors">
                        <div>
                          <h3 className="text-[#E1E7EF] font-medium">Email Notifications</h3>
                          <p className="text-[#7D8590] text-sm">Receive notifications about your account activity</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={preferences.notifications}
                          onChange={(e) => setPreferences({ ...preferences, notifications: e.target.checked })}
                          className="w-5 h-5"
                        />
                      </label>

                      <label className="flex items-center justify-between p-4 bg-[#0E1217] border border-[#30363D] rounded-lg cursor-pointer hover:border-[#667eea] transition-colors">
                        <div>
                          <h3 className="text-[#E1E7EF] font-medium">Newsletter</h3>
                          <p className="text-[#7D8590] text-sm">Get the latest QA articles and updates</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={preferences.newsletter}
                          onChange={(e) => setPreferences({ ...preferences, newsletter: e.target.checked })}
                          className="w-5 h-5"
                        />
                      </label>

                      <label className="flex items-center justify-between p-4 bg-[#0E1217] border border-[#30363D] rounded-lg cursor-pointer hover:border-[#667eea] transition-colors">
                        <div>
                          <h3 className="text-[#E1E7EF] font-medium">Weekly Digest</h3>
                          <p className="text-[#7D8590] text-sm">Summary of top articles every week</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={preferences.weekly_digest}
                          onChange={(e) => setPreferences({ ...preferences, weekly_digest: e.target.checked })}
                          className="w-5 h-5"
                        />
                      </label>
                    </div>

                    <button
                      onClick={handlePreferencesUpdate}
                      disabled={saving}
                      className="w-full py-3 px-6 bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:from-[#5568d3] hover:to-[#6a4291] text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Save size={20} />
                      {saving ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </div>
                )}

                {/* Danger Zone Tab */}
                {activeTab === 'danger' && (
                  <div className="space-y-6">
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                      <h3 className="text-xl font-semibold text-red-400 mb-2 flex items-center gap-2">
                        <AlertCircle size={20} />
                        Delete Account
                      </h3>
                      <p className="text-[#7D8590] mb-4">
                        Once you delete your account, there is no going back. Please be certain.
                      </p>

                      {!showDeleteConfirm ? (
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors flex items-center gap-2"
                        >
                          <Trash2 size={18} />
                          Delete Account
                        </button>
                      ) : (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                              Type DELETE to confirm
                            </label>
                            <input
                              type="text"
                              value={deleteConfirmation}
                              onChange={(e) => setDeleteConfirmation(e.target.value)}
                              placeholder="Type DELETE"
                              className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-red-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[#E1E7EF] text-sm font-medium mb-2">
                              Enter your password to confirm
                            </label>
                            <input
                              type="password"
                              value={deletePassword}
                              onChange={(e) => setDeletePassword(e.target.value)}
                              placeholder="Your password"
                              className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-red-500"
                            />
                          </div>

                          <div className="flex gap-3">
                            <button
                              onClick={() => {
                                setShowDeleteConfirm(false);
                                setDeleteConfirmation('');
                                setDeletePassword('');
                              }}
                              className="flex-1 px-4 py-3 bg-[#21262D] hover:bg-[#30363D] text-[#E1E7EF] font-medium rounded-lg transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleDeleteAccount}
                              disabled={deleteConfirmation !== 'DELETE' || !deletePassword}
                              className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {saving ? 'Deleting...' : 'Delete My Account'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}