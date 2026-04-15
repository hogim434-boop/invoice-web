import type { InvoiceViewProps } from "@/types/invoice";
import { InvoiceBlockRenderer } from "@/components/invoice/InvoiceBlock";
import { PdfDownloadButton } from "@/components/invoice/PdfDownloadButton";
import { InvoicePropertyTable } from "@/components/invoice/InvoicePropertyTable";
import { Separator } from "@/components/ui/separator";

/**
 * 견적서 전체 레이아웃 컴포넌트
 *
 * 서버 컴포넌트로, 노션에서 가져온 견적서 데이터를
 * 공식적인 한국식 견적서 문서 형태로 렌더링합니다.
 *
 * 구조:
 * - PDF 버튼: 문서 외부 우측 상단 (인쇄 시 숨김)
 * - 문서 카드: 흰 배경 A4 스타일
 *   - 헤더: 문서 제목 중앙 정렬 (넓은 자간)
 *   - 속성 테이블: 라벨|값 2열 테두리 테이블
 *   - 본문 블록: 텍스트, 테이블, 리스트 등
 */
export function InvoiceView({ meta, blocks, relationTitles }: InvoiceViewProps) {
  // title 속성을 제외한 DB 속성이 하나라도 있는지 확인
  const hasProperties =
    meta.properties &&
    Object.values(meta.properties).some((p) => p.type !== "title");

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      {/* PDF 다운로드 버튼 - 문서 외부, 인쇄 시 숨김 */}
      <div className="max-w-3xl mx-auto mb-3 flex justify-end no-print">
        <PdfDownloadButton title={meta.title} />
      </div>

      {/* 견적서 본문 - A4 용지 느낌의 흰 배경 문서 */}
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 shadow-sm print-clean">

        {/* 문서 헤더 - 제목 중앙 정렬 */}
        <div className="px-12 py-10 border-b border-gray-200 text-center">
          {meta.icon && (
            <span className="block text-2xl mb-2">{meta.icon}</span>
          )}
          <h1 className="text-2xl font-bold text-gray-900 tracking-[0.5em] uppercase">
            {meta.title}
          </h1>
        </div>

        {/* 문서 본문 */}
        <div className="px-12 py-8 space-y-6">
          {/* 데이터베이스 속성 테이블 */}
          {hasProperties && meta.properties && (
            <InvoicePropertyTable properties={meta.properties} relationTitles={relationTitles} />
          )}

          {/* 속성과 블록이 모두 있을 때 구분선 */}
          {hasProperties && blocks.length > 0 && (
            <Separator className="my-6" />
          )}

          {/* 견적서 본문 블록들을 순서대로 렌더링 */}
          {blocks.map((block) => (
            <InvoiceBlockRenderer key={block.id} block={block} />
          ))}

          {/* 속성도 블록도 없을 때만 안내 메시지 표시 */}
          {!hasProperties && blocks.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-400 text-sm">
                견적서 내용이 비어 있습니다.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 하단 안내 문구 - 인쇄 시 숨김 */}
      <p className="max-w-3xl mx-auto text-center text-xs text-gray-400 mt-5 no-print">
        이 견적서는 노션(Notion)에서 작성되었습니다.
      </p>
    </div>
  );
}
