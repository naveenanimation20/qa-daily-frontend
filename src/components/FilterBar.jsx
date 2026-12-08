import { CATEGORIES } from '../utils/constants';

export default function FilterBar({ selectedCategory, onCategoryChange }) {
  return (
    <div className="relative -mx-4 sm:mx-0">
      <div
        role="tablist"
        aria-label="Categories"
        className="flex items-center gap-2 overflow-x-auto scrollbar-none px-4 sm:px-0 pb-1"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(category.id)}
              className={active ? 'chip-active' : 'chip-idle'}
            >
              <span aria-hidden="true">{category.icon}</span>
              {category.name}
            </button>
          );
        })}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 bottom-1 w-8 bg-gradient-to-l from-canvas to-transparent sm:hidden" />
    </div>
  );
}
