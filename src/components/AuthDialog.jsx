import { X } from 'lucide-react';
import Modal from './ui/Modal';
import Login from './login';
import LogoMark from './ui/LogoMark';

const COPY = {
  read: ['Keep reading on QA Daily', 'Create a free account to open stories, vote and join the discussion.'],
  bookmark: ['Save stories for later', 'Create a free account to keep a reading list across devices.'],
  submit: ['Share an article', 'Sign in to submit articles to the QA Daily community.'],
  follow: ['Follow your favourite sources', 'Sign in to follow or hide sources.'],
  bookmarks: ['Your reading list', 'Sign in to see the stories you saved.'],
  foryou: ['A feed that knows what you test', 'Sign in and For You picks stories from the sources and topics you follow.'],
  brief: ['Your Morning Brief', 'Sign in to change your daily email and the sources it follows.'],
  default: ['Join QA Daily', 'The best testing and automation writing, picked every day. Free.'],
};

export default function AuthDialog({ open, reason = 'default', signup = true, onClose, onLogin, onShowTerms, onShowPrivacy }) {
  const [title, text] = COPY[reason] || COPY.default;
  return (
    <Modal open={open} onClose={onClose} hideHeader maxWidth="max-w-md" bodyClassName="p-6 sm:p-8" labelledBy="auth-dialog-title">
      <button onClick={onClose} className="icon-btn absolute right-3 top-3" aria-label="Close">
        <X size={20} />
      </button>
      <Login
        key={`${reason}-${signup}`}
        embedded
        initialSignup={signup}
        onLogin={onLogin}
        onShowTerms={onShowTerms}
        onShowPrivacy={onShowPrivacy}
        heading={
          <div className="text-center mb-6">
            <LogoMark size={40} className="mx-auto mb-4" />
            <h2 id="auth-dialog-title" className="headline text-[26px] font-semibold leading-tight">
              {title}
            </h2>
            <p className="text-sm text-muted mt-2">{text}</p>
          </div>
        }
      />
    </Modal>
  );
}
