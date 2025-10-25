import React, { useState } from 'react';

// Proper testing categories
const TESTING_CATEGORIES = [
  { id: 'automation', label: 'Test Automation', icon: '🤖' },
  { id: 'best-practices', label: 'Best Practices', icon: '💡' },
  { id: 'performance', label: 'Performance Testing', icon: '🚀' },
  { id: 'security', label: 'Security Testing', icon: '🔒' },
  { id: 'api-testing', label: 'API Testing', icon: '🔌' },
  { id: 'mobile', label: 'Mobile Testing', icon: '📱' },
  { id: 'community', label: 'Community & News', icon: '👥' }
];

export default function SubmitArticle({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',           // REQUIRED - Full Name
    email: '',          // REQUIRED - Email
    link: '',           // REQUIRED - URL
    category: 'automation',  // REQUIRED - Category
    title: '',          // OPTIONAL - Auto-detected
    description: '',    // OPTIONAL - Auto-detected
    image: ''           // OPTIONAL - Auto-detected
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [charCount, setCharCount] = useState(0);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // ✅ VALIDATE MANDATORY FIELDS
    if (!formData.name.trim()) {
      setError('Full name is required');
      return;
    }

    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }

    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      setError('Please enter a valid email address');
      return;
    }

    if (!formData.link.trim()) {
      setError('Article URL is required');
      return;
    }

    // Validate URL format
    try {
      new URL(formData.link);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    if (!formData.category) {
      setError('Category is required');
      return;
    }

    // Validate optional fields if provided
    if (formData.description && formData.description.length > 10000) {
      setError('Description cannot exceed 10,000 characters');
      return;
    }

    if (formData.image && formData.image.trim()) {
      try {
        new URL(formData.image);
      } catch {
        setError('Please enter a valid image URL');
        return;
      }
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('https://qa-daily-backend-production-95b9.up.railway.app/api/articles/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          url: formData.link,           // REQUIRED
          category: formData.category,   // REQUIRED
          submitted_by: formData.email,  // REQUIRED
          submitter_name: formData.name, // REQUIRED
          title: formData.title || undefined,        // OPTIONAL
          description: formData.description || undefined,  // OPTIONAL
          image_url: formData.image || undefined,    // OPTIONAL
          source: 'User Submission'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit article');
      }

      // Success!
      alert('✅ Article submitted for review! You\'ll receive an email when it\'s approved or rejected.');
      onSuccess();
      onClose();
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        link: '',
        category: 'automation',
        title: '',
        description: '',
        image: ''
      });
      setCharCount(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Track character count for description
    if (name === 'description') {
      setCharCount(value.length);
    }
    
    setFormData({ ...formData, [name]: value });
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#161B22] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#30363D]">
        {/* Header */}
        <div className="sticky top-0 bg-[#161B22] border-b border-[#30363D] px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#E1E7EF]">Submit Article</h2>
            <p className="text-sm text-[#7D8590]">Share quality QA content with the community</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#7D8590] hover:text-[#E1E7EF] transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Error */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* REQUIRED FIELDS */}
          <div className="bg-[#667eea]/10 border border-[#667eea]/30 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-semibold text-[#667eea] mb-3">Required Information</h3>
            
            {/* Full Name */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#E1E7EF] mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] focus:ring-1 focus:ring-[#667eea]"
                placeholder="John Doe"
              />
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#E1E7EF] mb-2">
                Your Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] focus:ring-1 focus:ring-[#667eea]"
                placeholder="your.email@example.com"
              />
              <p className="mt-1 text-xs text-[#7D8590]">
                📧 We'll email you when your article is reviewed
              </p>
            </div>

            {/* URL */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#E1E7EF] mb-2">
                Article URL *
              </label>
              <input
                type="url"
                name="link"
                value={formData.link}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] focus:ring-1 focus:ring-[#667eea]"
                placeholder="https://example.com/your-article"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-[#E1E7EF] mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] focus:outline-none focus:border-[#667eea] focus:ring-1 focus:ring-[#667eea]"
              >
                {TESTING_CATEGORIES.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* OPTIONAL FIELDS */}
          <div className="border-t border-[#30363D] pt-5">
            <h3 className="text-sm font-semibold text-[#E1E7EF] mb-3">
              Optional (Auto-Detected)
            </h3>
            <p className="text-xs text-[#7D8590] mb-4">
              Leave these fields empty and we'll automatically extract them from the article URL
            </p>

            {/* Title */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#7D8590] mb-2">
                Article Title (Optional)
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                maxLength="200"
                className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] focus:ring-1 focus:ring-[#667eea]"
                placeholder="Leave empty to auto-detect"
              />
            </div>

            {/* Image URL */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#7D8590] mb-2">
                Article Image URL (Optional)
              </label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] focus:ring-1 focus:ring-[#667eea]"
                placeholder="Leave empty to auto-detect"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-[#7D8590] mb-2">
                Description (Optional)
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                maxLength="10000"
                className="w-full px-4 py-3 bg-[#0E1217] border border-[#30363D] rounded-lg text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] focus:ring-1 focus:ring-[#667eea] resize-none"
                placeholder="Leave empty to auto-detect"
              />
              <div className="flex justify-end mt-1">
                <p className={`text-xs ${charCount > 10000 ? 'text-red-400' : 'text-[#7D8590]'}`}>
                  {charCount.toLocaleString()} / 10,000
                </p>
              </div>
            </div>
          </div>

          {/* Guidelines */}
          <div className="bg-[#667eea]/10 border border-[#667eea]/30 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-[#667eea] mb-2">✨ Smart Auto-Detection</h4>
            <ul className="text-xs text-[#7D8590] space-y-1">
              <li>🤖 Just paste the article URL - we'll auto-fetch title, description & image!</li>
              <li>✏️ Or manually provide details if you prefer</li>
              <li>✅ Works with Medium, Dev.to, blogs, and most websites</li>
              <li>⚡ Fast and automatic - no extra work needed</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 bg-[#21262D] hover:bg-[#30363D] text-[#E1E7EF] font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-gradient-to-br from-[#667eea] to-[#764ba2] hover:shadow-lg hover:shadow-[#667eea]/40 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Article'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}