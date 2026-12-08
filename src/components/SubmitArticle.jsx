import { useEffect, useState } from 'react';
import { AlertCircle, ChevronDown, Sparkles, Send } from 'lucide-react';
import Modal from './ui/Modal';
import api from '../services/api';

const TESTING_CATEGORIES = [
  { id: 'automation', label: 'Test Automation' },
  { id: 'best-practices', label: 'Best Practices' },
  { id: 'performance', label: 'Performance Testing' },
  { id: 'security', label: 'Security Testing' },
  { id: 'api-testing', label: 'API Testing' },
  { id: 'ai-testing', label: 'AI in Testing' },
  { id: 'mobile', label: 'Mobile Testing' },
  { id: 'community', label: 'Community & News' },
];

const MAX_DESC = 10000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyForm = (user) => ({
  name: user?.name || '',
  email: user?.email || '',
  link: '',
  category: 'automation',
  title: '',
  description: '',
  image: '',
});

const isHttpUrl = (value) => {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

export default function SubmitArticle({ isOpen, onClose, onSuccess, currentUser }) {
  const [formData, setFormData] = useState(() => emptyForm(currentUser));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOptional, setShowOptional] = useState(false);

  // Fresh form (prefilled with the user's details) every time the modal opens.
  useEffect(() => {
    if (isOpen) {
      setFormData(emptyForm(currentUser));
      setError('');
      setShowOptional(false);
    }
  }, [isOpen, currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const validate = () => {
    if (!formData.name.trim()) return 'Full name is required';
    if (!EMAIL_RE.test(formData.email.trim())) return 'Please enter a valid email address';
    if (!formData.link.trim()) return 'Article URL is required';
    if (!isHttpUrl(formData.link.trim())) return 'Please enter a valid URL starting with http:// or https://';
    if (formData.description.length > MAX_DESC) return 'Description cannot exceed 10,000 characters';
    if (formData.image.trim() && !isHttpUrl(formData.image.trim())) return 'Please enter a valid image URL';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.submitArticle({
        url: formData.link.trim(),
        category: formData.category,
        submitted_by: formData.email.trim(),
        submitter_name: formData.name.trim(),
        title: formData.title.trim() || undefined,
        description: formData.description.trim() || undefined,
        image_url: formData.image.trim() || undefined,
        source: 'User Submission',
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit article');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={loading ? () => {} : onClose}
      title="Submit an article"
      subtitle="Share quality QA content with the community"
      maxWidth="max-w-xl"
      bodyClassName="p-0"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="p-6 space-y-4">
          {error && (
            <div className="alert-error" role="alert">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label htmlFor="sa-link" className="label">
              Article URL <span className="text-red-600">*</span>
            </label>
            <input
              id="sa-link"
              type="url"
              name="link"
              value={formData.link}
              onChange={handleChange}
              className="input"
              placeholder="https://example.com/your-article"
              autoFocus
              required
            />
          </div>

          <div>
            <label htmlFor="sa-category" className="label">
              Category <span className="text-red-600">*</span>
            </label>
            <select id="sa-category" name="category" value={formData.category} onChange={handleChange} className="input">
              {TESTING_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sa-name" className="label">
                Your name <span className="text-red-600">*</span>
              </label>
              <input id="sa-name" name="name" value={formData.name} onChange={handleChange} className="input" placeholder="Jane Doe" required />
            </div>
            <div>
              <label htmlFor="sa-email" className="label">
                Your email <span className="text-red-600">*</span>
              </label>
              <input
                id="sa-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>
          <p className="text-xs text-muted -mt-1">We’ll email you when your submission has been reviewed.</p>

          <div className="rounded-xl border border-brand/25 bg-brand/5 p-3.5 flex gap-3">
            <Sparkles size={18} className="text-brand-soft flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted leading-relaxed">
              <span className="text-fg font-medium">Smart auto-detection.</span> Just paste the URL — we’ll fetch the title,
              description and image automatically. Works with Medium, Dev.to and most blogs.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowOptional((v) => !v)}
            aria-expanded={showOptional}
            className="flex items-center gap-2 text-sm font-medium text-muted hover:text-fg"
          >
            <ChevronDown size={16} className={`transition-transform ${showOptional ? 'rotate-180' : ''}`} />
            Add details manually (optional)
          </button>

          {showOptional && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <label htmlFor="sa-title" className="label">Title</label>
                <input id="sa-title" name="title" value={formData.title} onChange={handleChange} maxLength={200} className="input" placeholder="Leave empty to auto-detect" />
              </div>
              <div>
                <label htmlFor="sa-image" className="label">Image URL</label>
                <input id="sa-image" type="url" name="image" value={formData.image} onChange={handleChange} className="input" placeholder="Leave empty to auto-detect" />
              </div>
              <div>
                <label htmlFor="sa-desc" className="label">Description</label>
                <textarea
                  id="sa-desc"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  maxLength={MAX_DESC}
                  className="input resize-y"
                  placeholder="Leave empty to auto-detect"
                />
                <p className="text-right text-xs text-subtle mt-1 tabular-nums">
                  {formData.description.length.toLocaleString()} / 10,000
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 flex gap-3 px-6 py-4 border-t border-line bg-surface">
          <button type="button" onClick={onClose} disabled={loading} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            <Send size={15} />
            {loading ? 'Submitting…' : 'Submit article'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
