import { notFound } from "next/navigation";
import { fetchAllBlocks, fetchPageMeta, fetchRelationTitles } from "@/lib/notion";
import { parseBlocks } from "@/lib/parseBlocks";
import { InvoiceView } from "@/components/invoice/InvoiceView";
import type { RelationTitles } from "@/types/invoice";

import type { Metadata } from "next";

/**
 * 견적서 뷰 페이지 (서버 컴포넌트)
 *
 * URL 예시: /invoice/abc123def456
 * 노션 페이지 ID를 URL 파라미터로 받아서,
 * 서버에서 노션 API를 호출하고 견적서를 렌더링합니다.
 *
 * 서버 컴포넌트의 장점:
 * - NOTION_API_KEY가 클라이언트에 절대 노출되지 않음
 * - 노션 API 호출이 서버에서 이루어져 빠름
 * - 클라이언트에 보내는 JavaScript 양이 최소화됨
 */

/** 페이지 props 타입 - Next.js 15+ 에서 params는 Promise 타입 */
type PageProps = {
  params: Promise<{ pageId: string }>;
};

/**
 * 동적 메타데이터 생성
 * 노션 페이지 제목을 브라우저 탭 제목으로 사용합니다.
 */
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { pageId } = await params;

  try {
    const meta = await fetchPageMeta(pageId);
    return {
      title: `${meta.title} | 견적서`,
      description: `${meta.title} - 견적서를 확인하세요.`,
    };
  } catch {
    return {
      title: "견적서",
      description: "견적서를 확인하세요.",
    };
  }
}

export default async function InvoicePage({ params }: PageProps) {
  // Next.js 15+ 에서 동적 라우트의 params는 Promise이므로 await 필수
  const { pageId } = await params;

  try {
    // 서버에서 노션 API 호출 (병렬 처리로 속도 향상)
    const [meta, rawBlocks] = await Promise.all([
      fetchPageMeta(pageId),
      fetchAllBlocks(pageId),
    ]);

    // 노션 블록 데이터를 우리 앱의 InvoiceBlock 형태로 변환
    const blocks = await parseBlocks(rawBlocks);

    // relation 속성의 연결된 페이지 제목을 병렬로 조회
    // 예: "항목" 컬럼에 연결된 페이지들의 제목을 가져와서 항목명으로 표시
    const relationTitles: RelationTitles = {};
    if (meta.properties) {
      await Promise.all(
        Object.entries(meta.properties)
          .filter(([, prop]) => prop.type === "relation")
          .map(async ([name, prop]) => {
            if (prop.type !== "relation") return;
            const ids = prop.relation.map((r) => r.id);
            if (ids.length > 0) {
              relationTitles[name] = await fetchRelationTitles(ids);
            }
          })
      );
    }

    return <InvoiceView meta={meta} blocks={blocks} relationTitles={relationTitles} />;
  } catch (error) {
    // 노션 API 에러 처리
    // 페이지를 찾을 수 없거나 권한이 없는 경우
    const isNotFound =
      error instanceof Error &&
      (error.message.includes("Could not find") ||
        error.message.includes("object_not_found"));

    if (isNotFound) {
      notFound(); // Next.js의 404 페이지로 이동
    }

    // 그 외 에러는 error.tsx에서 처리하도록 재throw
    throw error;
  }
}
