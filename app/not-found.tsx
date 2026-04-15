import { FileQuestion } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

/**
 * 전역 404 페이지
 * 존재하지 않는 경로로 접근했을 때 표시됩니다.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-6 text-center">
          <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">페이지를 찾을 수 없습니다</h2>
          <p className="text-sm text-muted-foreground">
            요청하신 페이지가 존재하지 않습니다.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
