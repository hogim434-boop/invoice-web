"use client";

/**
 * 견적서 에러 처리 UI (클라이언트 컴포넌트)
 *
 * "use client"가 필요한 이유:
 * Next.js의 error.tsx는 반드시 클라이언트 컴포넌트여야 합니다.
 * 에러가 발생했을 때 "다시 시도" 같은 인터랙션이 필요하기 때문입니다.
 *
 * 이 컴포넌트는 다음 상황에서 표시됩니다:
 * - 노션 API 키가 설정되지 않았을 때
 * - 노션 API 호출 중 네트워크 오류가 발생했을 때
 * - 기타 서버 측 오류
 */

import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function InvoiceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // 에러를 콘솔에 기록 (디버깅용)
  useEffect(() => {
    console.error("견적서 로딩 오류:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-6 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">견적서를 불러올 수 없습니다</h2>
          <p className="text-sm text-muted-foreground mb-6">
            {getErrorMessage(error)}
          </p>
          <Button onClick={reset} variant="outline" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            다시 시도
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * 에러 객체에서 사용자 친화적인 메시지를 추출합니다.
 * 기술적인 에러 메시지를 일반 사용자가 이해할 수 있는 문구로 변환합니다.
 *
 * 주의: 구체적인 케이스를 먼저 체크하고, 일반적인 케이스를 나중에 처리합니다.
 */
function getErrorMessage(error: Error): string {
  const msg = error.message.toLowerCase();

  if (msg.includes("unauthorized") || msg.includes("api_token")) {
    return "API 인증에 실패했습니다. 관리자에게 문의해 주세요.";
  }

  /* 비공개 페이지 또는 접근 권한 없음 케이스
   * 노션에서 Integration 권한이 없는 비공개 페이지에 접근 시 발생 */
  if (msg.includes("restricted") || msg.includes("forbidden")) {
    return "비공개 페이지입니다. 작성자에게 접근 권한을 요청해 주세요.";
  }

  if (msg.includes("rate_limited")) {
    return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
  }

  if (msg.includes("fetch") || msg.includes("network")) {
    return "네트워크 연결을 확인해 주세요.";
  }

  return "일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
}
