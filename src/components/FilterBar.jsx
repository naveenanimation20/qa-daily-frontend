import { CATEGORIES } from '../utils/constants';

// Section navigation, styled like a newspaper's section bar: plain labels
// with an underline on the active one.
export default function FilterBar({ selectedCategory, onCategoryChange }) {
  return (
    <div className="relative -mx-4 sm:mx-0 border-b border-line">
      <div
        role="tablist"
        aria-label="Categories"
        className="flex items-center gap-6 overflow-x-auto scrollbar-none px-4 sm:px-0"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(category.id)}
              className={`relative whitespace-nowrap py-3 text-sm transition-colors ${
                active ? 'text-fg font-semibold' : 'text-muted font-medium hover:text-fg'
              }`}
            >
              {category.name}
              <span
                className={`absolute inset-x-0 -bottom-px h-[2px] rounded-full transition-colors ${
                  active ? 'bg-brand' : 'bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 bottom-px w-10 bg-gradient-to-l from-canvas to-transparent sm:hidden" />
    </div>
  );
}
