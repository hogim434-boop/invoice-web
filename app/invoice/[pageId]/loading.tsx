import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

/**
 * 견적서 로딩 UI
 *
 * 노션 API에서 데이터를 가져오는 동안 표시되는 스켈레톤 UI입니다.
 * Next.js의 loading.tsx 컨벤션을 활용합니다.
 * (스켈레톤: 실제 콘텐츠와 비슷한 모양의 회색 박스로 로딩 상태를 표현하는 방식)
 * InvoiceView 레이아웃(bg-slate-100, py-10, px-8)과 동일한 스타일 유지
 */
export default function InvoiceLoading() {
  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      {/* 상단 버튼 영역 스켈레톤 */}
      <div className="max-w-3xl mx-auto mb-5 flex justify-end">
        <Skeleton className="h-9 w-32" />
      </div>

      <Card className="max-w-3xl mx-auto shadow-md">
        <CardHeader className="pb-6 pt-8 px-8">
          {/* 제목 스켈레톤 */}
          <Skeleton className="h-7 w-64 mb-3" />
          <Skeleton className="h-4 w-40" />
        </CardHeader>

        <Separator />

        <CardContent className="pt-8 pb-10 px-8 space-y-4">
          {/* 본문 영역 스켈레톤 - 실제 견적서와 비슷한 구조 */}
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />

          {/* 테이블 스켈레톤 */}
          <div className="space-y-2 mt-6">
            {/* 헤더 행 */}
            <Skeleton className="h-10 w-full" />
            {/* 데이터 행들 */}
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>

          {/* 리스트 스켈레톤 */}
          <div className="space-y-2 mt-4">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
