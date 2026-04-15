import { FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DatabaseIdForm } from "@/components/invoice/DatabaseIdForm";

/**
 * 루트 페이지 (/)
 *
 * 노션 데이터베이스 ID를 입력받아 해당 DB의 견적서 목록으로 이동합니다.
 * 목록 페이지: /db/[databaseId]
 */
export default function HomePage() {
  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-6 pb-6">
          <div className="text-center mb-6">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <h1 className="text-lg font-semibold">견적서 뷰어</h1>
            <p className="text-sm text-muted-foreground mt-1">
              노션 데이터베이스 ID를 입력하면 견적서 목록을 확인할 수 있습니다.
            </p>
          </div>
          {/* 데이터베이스 ID 입력 폼 (클라이언트 컴포넌트) */}
          <DatabaseIdForm />
        </CardContent>
      </Card>
    </div>
  );
}
