import { Skeleton } from '@/components/ui/Skeleton';

export function ProductDetailSkeleton() {
  return (
    <div className="max-w-[1280px] mx-auto px-3 py-4 sm:px-6 sm:py-10">
      <Skeleton className="h-4 w-60 mb-6" />
      <div className="grid grid-cols-12 gap-y-12 md:gap-12">
        <div className="col-span-12 md:col-span-7">
          <div className="w-3/4 mx-auto">
            <Skeleton className="aspect-[5/4] rounded-3xl" />
            <div className="mt-3 grid grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="aspect-square rounded-xl" />
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-12 md:col-span-5">
          <Skeleton className="h-5 w-20 mb-3" />
          <Skeleton className="h-12 w-full mb-3" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3 mb-6" />
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-4 w-40 mb-8" />
          <Skeleton className="h-10 w-3/4 mb-3" />
          <Skeleton className="h-10 w-2/3 mb-3" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}
