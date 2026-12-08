export default function ArticleCardSkeleton() {
  return (
    <div className="card overflow-hidden flex flex-col" aria-hidden="true">
      <div className="skeleton aspect-[16/9] rounded-none" />
      <div className="p-4 sm:p-5 flex flex-col gap-3">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-5 w-full" />
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-3 w-full mt-1" />
        <div className="skeleton h-3 w-2/3" />
        <div className="flex justify-between mt-3">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-4 w-6" />
        </div>
      </div>
    </div>
  );
}
