"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

/**
 * 노션 페이지 ID를 입력받아 견적서 페이지로 이동하는 폼 컴포넌트
 * 홈 페이지에서 URL을 직접 타이핑하지 않아도 접근 가능하게 해준다
 */
export function InvoiceIdForm() {
  const router = useRouter();
  const [pageId, setPageId] = useState("");

  // 폼 제출 시 /invoice/{pageId} 로 이동
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pageId.trim();
    if (!trimmed) return;
    router.push(`/invoice/${trimmed}`);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
      <Input
        placeholder="노션 페이지 ID 입력"
        value={pageId}
        onChange={(e) => setPageId(e.target.value)}
        className="flex-1"
      />
      {/* 입력값이 없으면 버튼 비활성화 */}
      <Button type="submit" disabled={!pageId.trim()}>
        <ArrowRight className="h-4 w-4" />
        이동
      </Button>
    </form>
  );
}
