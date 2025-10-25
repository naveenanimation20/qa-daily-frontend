import { CATEGORIES } from '../utils/constants';

export default function FilterBar({ selectedCategory, onCategoryChange }) {
  return (
    <div className="overflow-x-auto">
      <div className="flex items-center gap-3 pb-2">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`
              px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap
              transition-all duration-200 flex items-center gap-2
              ${selectedCategory === category.id
                ? 'bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white shadow-lg shadow-[#667eea]/30'
                : 'bg-[#1C2128] text-[#E1E7EF] hover:bg-[#21262D] border border-[#30363D]'
              }
            `}
          >
            <span>{category.icon}</span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}