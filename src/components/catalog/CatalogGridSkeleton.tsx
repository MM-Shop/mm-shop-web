import { Skeleton } from '@/components/ui/Skeleton';

export interface CatalogGridSkeletonProps {
  count?: number;
}

export function CatalogGridSkeleton({ count = 9 }: CatalogGridSkeletonProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-cream-200 overflow-hidden bg-cream-50">
          <Skeleton className="aspect-[5/4] rounded-none" />
          <div className="p-5 flex flex-col gap-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <div className="flex gap-1.5">
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="h-4 w-4 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
