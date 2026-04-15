import { FileQuestion, Mail } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * 견적서를 찾을 수 없을 때 표시되는 404 페이지
 *
 * 다음 상황에서 표시됩니다:
 * - 잘못된 페이지 ID로 접근했을 때
 * - 노션에서 페이지가 삭제되었을 때
 * - 노션 Integration에 해당 페이지 접근 권한이 없을 때
 */
export default function InvoiceNotFound() {
  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 pb-8 text-center">
          {/* 404 아이콘 */}
          <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />

          {/* 제목 */}
          <h2 className="text-lg font-semibold mb-2">견적서를 찾을 수 없습니다</h2>

          {/* 안내 메시지 */}
          <p className="text-sm text-muted-foreground mb-6">
            링크가 만료되었거나 페이지가 삭제되었을 수 있습니다.
          </p>

          <Separator className="mb-6" />

          {/* 작성자 문의 안내 */}
          <div className="flex flex-col items-center gap-2">
            <Mail className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-medium">작성자에게 문의하기</p>
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              견적서 링크를 보내드린 담당자에게 연락하시면
              <br />
              올바른 링크를 다시 받으실 수 있습니다.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
