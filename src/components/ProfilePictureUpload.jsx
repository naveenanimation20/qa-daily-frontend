import { useEffect, useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import Avatar from './ui/Avatar';
import Spinner from './ui/Spinner';
import toast from '../utils/toast';
import { API_BASE_URL } from '../services/api';

const OAUTH_HOSTS = ['googleusercontent', 'githubusercontent', 'twimg.com', 'licdn.com'];
const isOAuthUrl = (url) => !!url && OAUTH_HOSTS.some((h) => url.includes(h));

export default function ProfilePictureUpload({ currentUser, onProfileUpdate }) {
  const initial = currentUser?.profile_image || currentUser?.profilePictureUrl || currentUser?.profile_picture_url || '';
  const [profilePic, setProfilePic] = useState(initial);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => setProfilePic(initial), [initial]);

  const displayName = currentUser?.name || currentUser?.email || 'User';
  const token = () => localStorage.getItem('token');

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // allow re-selecting the same file later
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Please choose an image file');
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be smaller than 5MB');

    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result);
    reader.readAsDataURL(file);
    upload(file);
  };

  const upload = async (file) => {
    if (!token()) return toast.error('You must be logged in to upload a profile picture');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('profilePicture', file);
      const response = await fetch(`${API_BASE_URL}/api/user/profile-picture`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token()}` },
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Upload failed (${response.status})`);

      const url = data.profilePictureUrl || data.profile_image || data.url || data.user?.profile_image;
      setProfilePic(url);
      onProfileUpdate?.({ ...currentUser, profile_image: url });
      toast.success('Profile picture updated');
    } catch (error) {
      toast.error(`Upload failed: ${error.message}`);
    } finally {
      setPreviewUrl(null);
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!window.confirm('Remove your profile picture?')) return;
    setUploading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/profile-picture`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to remove picture');
      }
      setProfilePic('');
      onProfileUpdate?.({ ...currentUser, profile_image: null });
      toast.success('Profile picture removed');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  const oauth = isOAuthUrl(profilePic);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <Avatar src={previewUrl || profilePic} name={displayName} size="xl" className="ring-4 ring-elevated shadow-pop" />
        {uploading && (
          <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
            <Spinner size={28} className="border-white/30 border-t-white" />
          </div>
        )}
        {!uploading && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 h-9 w-9 rounded-full bg-gradient-to-br from-brand to-brand-2 text-white flex items-center justify-center ring-4 ring-surface hover:scale-105 transition-transform"
            aria-label="Change profile picture"
          >
            <Camera size={16} />
          </button>
        )}
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />

      <div className="flex gap-2 w-full">
        <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="btn-secondary btn-sm flex-1">
          <Upload size={14} />
          {profilePic ? 'Change' : 'Upload'}
        </button>
        {profilePic && !oauth && (
          <button
            onClick={handleRemove}
            disabled={uploading}
            className="btn btn-sm border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20"
          >
            <X size={14} /> Remove
          </button>
        )}
      </div>
      <p className="text-[11px] text-subtle text-center">
        JPG, PNG or GIF · max 5MB
        {oauth && <span className="block text-brand-soft mt-1">Using your Google profile picture</span>}
      </p>
    </div>
  );
}
