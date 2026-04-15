"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

/**
 * 노션 데이터베이스 ID 입력 폼
 * 입력한 ID로 /db/[databaseId] 목록 페이지로 이동합니다.
 */
export function DatabaseIdForm() {
  const router = useRouter();
  const [databaseId, setDatabaseId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = databaseId.trim();
    if (!trimmed) return;
    // 노션 ID에 포함된 하이픈 제거 (붙여넣기 편의 처리)
    const normalized = trimmed.replace(/-/g, "");
    router.push(`/db/${normalized}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Input
        placeholder="데이터베이스 ID 입력 (예: 342761e4...)"
        value={databaseId}
        onChange={(e) => setDatabaseId(e.target.value)}
        className="font-mono text-sm"
      />
      <Button type="submit" disabled={!databaseId.trim()} className="w-full">
        <Search className="h-4 w-4 mr-1" />
        견적서 목록 보기
      </Button>
    </form>
  );
}
