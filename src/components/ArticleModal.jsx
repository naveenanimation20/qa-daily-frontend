import { useEffect, useState } from 'react';
import { ArrowUpRight, X, ArrowBigUp, ArrowBigDown, MessageSquare, Link2, Check, Calendar } from 'lucide-react';
import Modal from './ui/Modal';
import Avatar from './ui/Avatar';
import CommentSection from './CommentSection';
import BookmarkButton from './BookmarkButton';
import ProfileHoverCard from './ProfileHoverCard';
import api from '../services/api';
import toast from '../utils/toast';
import { formatDate, getArticleDate, getArticleUrl, getSourceName } from '../utils/format';

const SHARE_TARGETS = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    color: 'text-[#0A66C2]',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  {
    id: 'twitter',
    label: 'X',
    color: 'text-fg',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    color: 'text-[#25D366]',
    path: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    color: 'text-[#1877F2]',
    path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
];

const normalizeVote = (v) => (v === 'upvote' ? 'up' : v === 'downvote' ? 'down' : v || null);

export default function ArticleModal({ article, currentUser, isOpen, onClose, onArticleUpdate }) {
  const [copied, setCopied] = useState(false);
  const [userVote, setUserVote] = useState(normalizeVote(article?.userVote));
  const [upvotes, setUpvotes] = useState(article?.upvotes || 0);
  const [downvotes, setDownvotes] = useState(article?.downvotes || 0);
  const [commentCount, setCommentCount] = useState(article?.comment_count || 0);
  const [isVoting, setIsVoting] = useState(false);
  const [shareUrl, setShareUrl] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setUpvotes(article?.upvotes || 0);
    setDownvotes(article?.downvotes || 0);
    setCommentCount(article?.comment_count || 0);
    setUserVote(normalizeVote(article?.userVote));
    setImgFailed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article?.id]);

  useEffect(() => {
    if (!article?.id || !isOpen) return undefined;
    let cancelled = false;
    api
      .getArticleShareUrl(article.id)
      .then((data) => {
        if (!cancelled) setShareUrl(data.qaShareUrl || data.shareUrl || data.shareUrls?.copy || null);
      })
      .catch(() => {});
    api.trackArticleView(article.id, document.referrer || null);
    return () => {
      cancelled = true;
    };
  }, [article?.id, isOpen]);

  if (!isOpen || !article) return null;

  const articleUrl = getArticleUrl(article);
  const displaySource = getSourceName(article);
  const authorName = article.author || article.submitter_name || displaySource;
  const authorImage = article.author_profile_image || article.submitter_profile_image || null;
  const authorId = article.author_id || article.submitter_id;
  const image = !imgFailed && (article.image_url || article.image);
  const linkToShare = shareUrl || articleUrl;
  const date = getArticleDate(article);

  const pushUpdate = (patch) =>
    onArticleUpdate?.({ ...article, upvotes, downvotes, comment_count: commentCount, ...patch });

  const handleVote = async (voteType) => {
    if (isVoting) return;
    if (!currentUser) {
      toast.info('Log in to vote on articles');
      return;
    }
    setIsVoting(true);

    const prev = { userVote, upvotes, downvotes };
    let nextUp = upvotes;
    let nextDown = downvotes;
    if (userVote === 'up') nextUp -= 1;
    if (userVote === 'down') nextDown -= 1;
    const nextVote = userVote === voteType ? null : voteType;
    if (nextVote === 'up') nextUp += 1;
    if (nextVote === 'down') nextDown += 1;

    setUserVote(nextVote);
    setUpvotes(Math.max(0, nextUp));
    setDownvotes(Math.max(0, nextDown));

    try {
      const data = await api.voteOnArticle(article.id, nextVote);
      const up = data?.upvotes ?? nextUp;
      const down = data?.downvotes ?? nextDown;
      setUpvotes(up);
      setDownvotes(down);
      pushUpdate({ upvotes: up, downvotes: down, userVote: nextVote });
    } catch (error) {
      setUserVote(prev.userVote);
      setUpvotes(prev.upvotes);
      setDownvotes(prev.downvotes);
      toast.error('Failed to save vote. Please try again.');
    } finally {
      setIsVoting(false);
    }
  };

  const handleCommentCountChange = (next) => {
    const value = typeof next === 'function' ? next(commentCount) : next;
    const safe = Math.max(0, value);
    setCommentCount(safe);
    pushUpdate({ comment_count: safe });
  };

  const handleShare = (platform) => {
    const url = encodeURIComponent(linkToShare);
    const title = encodeURIComponent(article.title || '');
    const targets = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
    };
    window.open(targets[platform], '_blank', 'noopener,noreferrer,width=600,height=520');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(linkToShare);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  const voteBtn = (type) => {
    const active = userVote === type;
    const Icon = type === 'up' ? ArrowBigUp : ArrowBigDown;
    const activeCls =
      type === 'up'
        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
        : 'bg-red-50 text-red-600 border-red-200';
    return (
      <button
        onClick={() => handleVote(type)}
        disabled={isVoting}
        aria-pressed={active}
        aria-label={type === 'up' ? 'Upvote' : 'Downvote'}
        className={`btn border px-3.5 ${active ? activeCls : 'bg-elevated border-line text-muted hover:text-fg hover:bg-raised'}`}
      >
        <Icon size={18} fill={active ? 'currentColor' : 'none'} />
        <span className="tabular-nums">{type === 'up' ? upvotes : downvotes}</span>
      </button>
    );
  };

  return (
    <Modal open={isOpen} onClose={onClose} hideHeader maxWidth="max-w-5xl" bodyClassName="" labelledBy="article-modal-title">
      <div className="flex flex-col lg:flex-row min-h-0 max-h-[92vh] sm:max-h-[90vh]">
        {/* Main column */}
        <div className="flex-1 min-w-0 overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 sm:px-6 py-3 bg-surface/90 backdrop-blur border-b border-line">
            <span className="badge bg-brand-tint text-brand-soft truncate">{displaySource}</span>
            <button onClick={onClose} className="icon-btn -mr-2" aria-label="Close">
              <X size={20} />
            </button>
          </div>

          {image ? (
            <div className="w-full aspect-[2/1] max-h-[320px] bg-elevated">
              <img
                src={image}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={() => setImgFailed(true)}
              />
            </div>
          ) : null}

          <div className="p-5 sm:p-6">
            <h2 id="article-modal-title" className="headline text-2xl sm:text-[30px] font-semibold leading-[1.15] mb-3">
              {article.title}
            </h2>

            {date && (
              <div className="flex items-center gap-2 text-muted text-sm mb-5">
                <Calendar size={15} />
                <span>{formatDate(date)}</span>
                {article.readingTime ? <span className="text-subtle">· {article.readingTime} min read</span> : null}
              </div>
            )}

            {(article.description || article.summary) && (
              <p className="text-[15px] text-muted leading-relaxed mb-5 whitespace-pre-line">
                {article.description || article.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pb-5 mb-1 border-b border-line">
              {voteBtn('up')}
              {voteBtn('down')}
              <span className="btn bg-elevated border border-line text-muted pointer-events-none px-3.5">
                <MessageSquare size={16} />
                <span className="tabular-nums">{commentCount}</span>
              </span>
              {articleUrl && (
                <a href={articleUrl} target="_blank" rel="noopener noreferrer" className="btn-primary ml-auto w-full sm:w-auto">
                  Read full article <ArrowUpRight size={16} />
                </a>
              )}
            </div>

            {/* On small screens, the sidebar content flows here */}
            <div className="lg:hidden py-5 border-b border-line">
              <ShareRow onShare={handleShare} onCopy={handleCopyLink} copied={copied} />
              <div className="mt-3">
                <BookmarkButton articleId={article.id} variant="full" />
              </div>
            </div>

            <CommentSection
              articleId={article.id}
              currentUser={currentUser}
              commentCount={commentCount}
              onCommentCountChange={handleCommentCountChange}
            />
          </div>
        </div>

        {/* Sidebar (desktop) */}
        <aside className="hidden lg:flex w-[280px] flex-shrink-0 flex-col gap-6 border-l border-line bg-canvas/60 p-6 overflow-y-auto">
          <div className="flex flex-col items-center text-center">
            <Avatar src={authorImage} name={authorName} size="lg" className="mb-3" />
            <ProfileHoverCard userId={authorId} username={authorName}>
              <span className="text-sm font-semibold text-fg">{authorName}</span>
            </ProfileHoverCard>
            <p className="text-xs text-muted mt-0.5">Author</p>
          </div>

          <div className="text-center pb-6 border-b border-line">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle mb-2">Source</p>
            <span className="badge bg-elevated text-brand-soft border border-line">{displaySource}</span>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle mb-3">Share</p>
            <ShareRow onShare={handleShare} onCopy={handleCopyLink} copied={copied} vertical />
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle mb-3">Save for later</p>
            <BookmarkButton articleId={article.id} variant="full" />
          </div>
        </aside>
      </div>
    </Modal>
  );
}

function ShareRow({ onShare, onCopy, copied, vertical = false }) {
  return (
    <div className={vertical ? 'flex flex-col gap-1.5' : 'flex flex-wrap gap-2'}>
      <button
        onClick={onCopy}
        className={`flex items-center gap-3 rounded-xl border border-line bg-elevated hover:bg-raised transition-colors ${
          vertical ? 'p-2.5' : 'px-3 py-2'
        }`}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-tint text-brand-soft">
          {copied ? <Check size={15} /> : <Link2 size={15} />}
        </span>
        <span className="text-xs font-medium text-fg">{copied ? 'Copied!' : 'Copy link'}</span>
      </button>
      {SHARE_TARGETS.map((t) => (
        <button
          key={t.id}
          onClick={() => onShare(t.id)}
          aria-label={`Share on ${t.label}`}
          className={`flex items-center gap-3 rounded-xl border border-line bg-elevated hover:bg-raised transition-colors ${
            vertical ? 'p-2.5' : 'p-2'
          }`}
        >
          <span className={`flex h-7 w-7 items-center justify-center rounded-lg bg-elevated ${t.color}`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={t.path} />
            </svg>
          </span>
          {vertical && <span className="text-xs font-medium text-fg">{t.label}</span>}
        </button>
      ))}
    </div>
  );
}
