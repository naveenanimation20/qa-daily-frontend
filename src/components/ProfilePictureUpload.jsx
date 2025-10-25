import { useState, useRef } from 'react';
import { Camera, Upload, X, Loader } from 'lucide-react';

export default function ProfilePictureUpload({ currentUser, onProfileUpdate, backendUrl }) {
  const BACKEND_URL = backendUrl || 
                      import.meta.env.VITE_API_URL || 
                      'https://qa-daily-backend-production-95b9.up.railway.app';
  
  const [profilePic, setProfilePic] = useState(
    currentUser?.profile_image || currentUser?.profilePictureUrl || currentUser?.profile_picture_url || ''
  );
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const getInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const displayName = currentUser?.name || currentUser?.email || 'User';

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload the file
    uploadProfilePicture(file);
  };

  // Upload profile picture to backend
  const uploadProfilePicture = async (file) => {
    setUploading(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('profilePicture', file);

      // ✅ FIXED: Use 'token' instead of 'authToken' to match Profile.jsx
      const token = localStorage.getItem('token');

      if (!token) {
        alert('You must be logged in to upload a profile picture');
        setUploading(false);
        setPreviewUrl(null);
        return;
      }

      console.log('🔐 Uploading with token:', token.substring(0, 20) + '...');

      // Upload to your backend
      const response = await fetch(`${BACKEND_URL}/api/user/profile-picture`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Upload failed with status ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ Upload success:', data);
      
      // Update profile picture URL - check multiple possible field names
      const newProfilePicUrl = data.profilePictureUrl || data.profile_image || data.url;
      setProfilePic(newProfilePicUrl);
      setPreviewUrl(null);

      // Notify parent component with updated user object
      if (onProfileUpdate) {
        onProfileUpdate({
          ...currentUser,
          profile_image: newProfilePicUrl,
          profilePictureUrl: newProfilePicUrl,
          profile_picture_url: newProfilePicUrl
        });
      }

      // ✅ Also update localStorage user object
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({
        ...storedUser,
        profile_image: newProfilePicUrl
      }));

      alert('Profile picture updated successfully!');
    } catch (error) {
      console.error('❌ Upload error:', error);
      alert(`Failed to upload profile picture: ${error.message}`);
      setPreviewUrl(null);
    } finally {
      setUploading(false);
    }
  };

  // Handle remove profile picture
  const handleRemovePicture = async () => {
    // Don't allow removing Google/OAuth profile pictures
    if (profilePic && (
      profilePic.includes('googleusercontent') ||
      profilePic.includes('githubusercontent') ||
      profilePic.includes('twimg.com') ||
      profilePic.includes('licdn.com')
    )) {
      alert('You cannot remove OAuth profile pictures. Please upload a custom picture to replace it.');
      return;
    }

    if (!confirm('Are you sure you want to remove your profile picture?')) {
      return;
    }

    setUploading(true);

    try {
      // ✅ FIXED: Use 'token' instead of 'authToken'
      const token = localStorage.getItem('token');

      if (!token) {
        alert('You must be logged in to remove your profile picture');
        setUploading(false);
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/user/profile-picture`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to remove picture');
      }

      setProfilePic('');
      setPreviewUrl(null);

      if (onProfileUpdate) {
        onProfileUpdate({
          ...currentUser,
          profile_image: null,
          profilePictureUrl: null,
          profile_picture_url: null
        });
      }

      // Update localStorage
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({
        ...storedUser,
        profile_image: null
      }));

      alert('Profile picture removed successfully!');
    } catch (error) {
      console.error('❌ Remove error:', error);
      alert(`Failed to remove profile picture: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const currentDisplayPic = previewUrl || profilePic;

  // Check if current picture is from OAuth provider
  const isOAuthPicture = profilePic && (
    profilePic.includes('googleusercontent') ||
    profilePic.includes('githubusercontent') ||
    profilePic.includes('twimg.com') ||
    profilePic.includes('licdn.com')
  );

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Profile Picture Display */}
      <div className="relative">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center text-white font-bold text-4xl shadow-xl overflow-hidden border-4 border-[#21262D]">
          {currentDisplayPic ? (
            <img 
              src={currentDisplayPic} 
              alt={displayName}
              className="w-full h-full object-cover"
              onError={(e) => {
                console.error('Image load error:', e);
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = `<span class="text-4xl font-bold">${getInitial(displayName)}</span>`;
              }}
            />
          ) : (
            getInitial(displayName)
          )}
        </div>

        {/* Upload Indicator */}
        {uploading && (
          <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
            <Loader className="w-8 h-8 text-white animate-spin" />
          </div>
        )}

        {/* Camera Button */}
        {!uploading && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 w-10 h-10 bg-gradient-to-r from-[#667eea] to-[#764ba2] rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform border-2 border-[#161B22]"
            title="Change profile picture"
          >
            <Camera size={20} />
          </button>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Action Buttons */}
      <div className="flex gap-3 w-full">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white text-sm font-medium rounded-lg hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Upload size={16} />
          {profilePic ? 'Change' : 'Upload'}
        </button>

        {profilePic && !uploading && !isOAuthPicture && (
          <button
            onClick={handleRemovePicture}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600/10 text-red-400 border border-red-600/20 text-sm font-medium rounded-lg hover:bg-red-600/20 transition-all"
          >
            <X size={16} />
            Remove
          </button>
        )}
      </div>

      {/* Info Text */}
      <div className="text-center w-full">
        <p className="text-[#7D8590] text-xs">
          JPG, PNG, GIF • Max 5MB
        </p>
        {isOAuthPicture && (
          <p className="text-[#667eea] text-xs mt-2">
            ✓ Using {profilePic.includes('googleusercontent') ? 'Google' : 'OAuth'} profile picture
          </p>
        )}
      </div>
    </div>
  );
}