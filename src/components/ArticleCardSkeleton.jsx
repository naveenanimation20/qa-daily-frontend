export default function ArticleCardSkeleton() {
  return (
    <div className="card overflow-hidden flex flex-col" aria-hidden="true">
      <div className="skeleton h-44 rounded-none" />
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="skeleton h-5 w-5 rounded-full" />
          <div className="skeleton h-3 w-24" />
        </div>
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-3 w-full mt-1" />
        <div className="skeleton h-3 w-2/3" />
        <div className="flex justify-between mt-2">
          <div className="skeleton h-6 w-28" />
          <div className="skeleton h-6 w-8" />
        </div>
      </div>
    </div>
  );
}
