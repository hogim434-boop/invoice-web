import { Skeleton } from "@/components/ui/skeleton";

/**
 * 견적서 목록 로딩 상태 — 데이터 fetch 중에 표시되는 스켈레톤 UI
 */
export default function Loading() {
  return (
    <div className="min-h-screen bg-muted/30 px-4 py-12">
      <div className="w-full max-w-lg mx-auto">
        {/* 헤더 스켈레톤 */}
        <div className="mb-6">
          <Skeleton className="h-8 w-32 mb-4" />
          <Skeleton className="h-6 w-40 mb-2" />
          <Skeleton className="h-3 w-64" />
        </div>

        {/* 목록 스켈레톤 */}
        <ul className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i}>
              <div className="rounded-xl border bg-card p-4 flex items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
