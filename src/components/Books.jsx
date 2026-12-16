import { useEffect, useMemo, useState } from 'react';
import { Search, ArrowUpRight, ArrowRight, BookOpen, X } from 'lucide-react';
import PageHeader from './ui/PageHeader';
import EmptyState from './ui/EmptyState';
import { BOOKS, SHELVES, LEVELS, BOOK_STORE, bookUrl, authorLine, trackBook } from '../config/books';

// A drawn cover: the book's colour, its title and author. We draw these
// rather than show publishers' artwork.
export function BookCover({ book, size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-[72px] text-[9px] p-2 gap-1',
    md: 'w-[104px] text-[11px] p-2.5 gap-1.5',
    lg: 'w-[148px] text-[14px] p-3.5 gap-2',
  };
  return (
    <div
      aria-hidden="true"
      className={`relative aspect-[2/3] flex-shrink-0 overflow-hidden rounded-[4px] rounded-r-md text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,.45)] flex flex-col ${sizes[size]} ${className}`}
      style={{ backgroundColor: book.cover }}
    >
      {/* spine shadow and sheen */}
      <span className="absolute inset-y-0 left-0 w-[7%] bg-black/25" />
      <span className="absolute inset-y-0 left-[7%] w-px bg-white/20" />
      <span className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/20" />
      <span className="relative ml-[6%] h-[3px] w-6 bg-white/70 rounded-full" />
      <span className="relative ml-[6%] font-display font-semibold leading-[1.12] line-clamp-5">{book.title}</span>
      <span className="relative ml-[6%] mt-auto text-[0.82em] font-medium uppercase tracking-normal text-white/80 line-clamp-2 [overflow-wrap:anywhere]">
        {book.authors[0].split(' ').slice(-1)[0]}
        {book.authors.length > 1 ? ' et al.' : ''}
      </span>
    </div>
  );
}

// Feed card that leads to the bookshelf. Shows three staff picks, a
// different three each day.
export function BookshelfCard({ onOpen }) {
  const picks = useMemo(() => {
    const featured = BOOKS.filter((b) => b.featured);
    const day = Math.floor(Date.now() / 864e5);
    return [0, 1, 2].map((i) => featured[(day * 3 + i) % featured.length]);
  }, []);
  return (
    <button
      type="button"
      onClick={() => {
        trackBook('bookshelf_open', null, 'feed');
        onOpen();
      }}
      className="group card overflow-hidden flex flex-col h-full text-left transition-colors hover:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/70"
    >
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-brand-tint flex items-end justify-center -space-x-3 pt-5">
        {picks.map((b, i) => (
          <BookCover
            key={b.id}
            book={b}
            size="md"
            className={`translate-y-6 transition-transform duration-300 ${
              i === 0 ? '-rotate-6 group-hover:translate-y-3' : i === 1 ? 'z-10 translate-y-3 group-hover:translate-y-0' : 'rotate-6 group-hover:translate-y-3'
            }`}
          />
        ))}
      </div>
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="kicker mb-2">The QA Daily bookshelf</p>
        <h3 className="headline text-[19px] leading-[1.25] font-semibold mb-2 decoration-brand/40 underline-offset-4 group-hover:underline">
          Books every tester should read
        </h3>
        <p className="text-sm text-muted leading-relaxed line-clamp-3 flex-1">
          {BOOKS.length} hand-picked books, from testing classics to Playwright, Selenium and books by Indian QA authors.
        </p>
        <div className="mt-4 flex items-center justify-end pt-3 border-t border-line">
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-soft">
            Open the bookshelf <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </button>
  );
}

function StoreLink({ book, placement, className = '' }) {
  return (
    <a
      href={bookUrl(book)}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={() => trackBook('book_click', book, placement)}
      className={`inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline ${className}`}
    >
      Find on {BOOK_STORE.name} <ArrowUpRight size={15} />
    </a>
  );
}

function BookCard({ book }) {
  const shelf = SHELVES.find((s) => s.id === book.shelves[0]);
  return (
    <article className="card p-4 sm:p-5 flex gap-4 sm:gap-5" data-book={book.id}>
      <BookCover book={book} className="self-start" />
      <div className="min-w-0 flex-1 flex flex-col">
        <p className="kicker">
          {shelf?.label}
          {book.level ? <span className="text-subtle"> · {LEVELS[book.level]}</span> : null}
        </p>
        <h3 className="headline mt-1.5 text-lg font-semibold leading-snug">{book.title}</h3>
        {book.subtitle && <p className="mt-0.5 text-sm text-muted line-clamp-2">{book.subtitle}</p>}
        <p className="mt-1.5 text-sm font-medium text-fg">{authorLine(book.authors)}</p>
        <p className="text-xs text-subtle">
          {[book.publisher, book.edition, book.year].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-2.5 text-sm text-muted leading-relaxed">{book.blurb}</p>
        <div className="mt-auto pt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          {book.tools?.map((t) => (
            <span key={t} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">
              {t}
            </span>
          ))}
          <StoreLink book={book} placement="books_grid" className="ml-auto" />
        </div>
      </div>
    </article>
  );
}

function StaffPicks({ books }) {
  return (
    <section aria-labelledby="staff-picks" className="mb-10">
      <h2 id="staff-picks" className="section-title mb-5">
        Staff picks
      </h2>
      <div className="flex gap-5 sm:gap-7 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
        {books.map((book) => (
          <a
            key={book.id}
            href={bookUrl(book)}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => trackBook('book_click', book, 'books_picks')}
            className="group w-[148px] flex-shrink-0"
            title={`${book.title} by ${authorLine(book.authors)}`}
          >
            <BookCover book={book} size="lg" className="transition-transform duration-200 group-hover:-translate-y-1" />
            <p className="mt-3 text-sm font-semibold text-fg leading-snug line-clamp-2 group-hover:text-brand">{book.title}</p>
            <p className="text-xs text-muted truncate">{authorLine(book.authors)}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

export default function Books({ onBack }) {
  const [shelf, setShelf] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const prev = document.title;
    document.title = 'Best software testing books · QA Daily';
    trackBook('books_view', null, 'books_page');
    return () => {
      document.title = prev;
    };
  }, []);

  const featured = useMemo(() => BOOKS.filter((b) => b.featured), []);
  const counts = useMemo(() => {
    const c = { all: BOOKS.length };
    BOOKS.forEach((b) => b.shelves.forEach((s) => (c[s] = (c[s] || 0) + 1)));
    return c;
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BOOKS.filter((b) => shelf === 'all' || b.shelves.includes(shelf)).filter(
      (b) =>
        !q ||
        [b.title, b.subtitle, b.publisher, ...b.authors, ...(b.tools || [])]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
    );
  }, [shelf, query]);

  return (
    <div className="min-h-screen bg-canvas">
      <PageHeader
        onBack={onBack}
        title="Bookshelf"
        subtitle="Books every tester should read"
        icon={<BookOpen size={22} className="text-brand" />}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 max-w-3xl">
          <p className="dateline">The QA Daily bookshelf</p>
          <h2 className="headline mt-2 text-3xl sm:text-[40px] font-semibold leading-tight">
            Books that make <span className="italic font-medium text-brand">better testers.</span>
          </h2>
          <p className="mt-3 text-muted leading-relaxed">
            {BOOKS.length} hand-picked books on testing, from the classics to new releases by Indian QA authors.
            Start with the staff picks, or browse by shelf.
          </p>
        </div>

        {!query && shelf === 'all' && <StaffPicks books={featured} />}

        <div className="flex flex-col-reverse gap-3 mb-6">
          <div
            role="tablist"
            aria-label="Shelves"
            className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
          >
            {SHELVES.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={shelf === s.id}
                onClick={() => setShelf(s.id)}
                className={shelf === s.id ? 'chip-active' : 'chip-idle'}
              >
                {s.label}
                <span className={shelf === s.id ? 'text-white/75' : 'text-subtle'}>{counts[s.id] || 0}</span>
              </button>
            ))}
          </div>
          <div className="relative sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, author or tool"
              aria-label="Search books"
              className="input h-10 w-full pl-9 pr-9"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-subtle hover:text-fg"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {shown.length ? (
          <div className="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="search"
            title="No books match"
            description="Try another title, author or tool."
          />
        )}

        <p className="mt-10 text-xs text-subtle max-w-2xl">
          Covers are drawn by QA Daily, not the publishers’ artwork. Links open a search on {BOOK_STORE.name}.
        </p>
      </main>
    </div>
  );
}
