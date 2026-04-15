import type { InvoiceBlock as InvoiceBlockType, TableData, ListItem, InvoiceBlockProps } from "@/types/invoice";
import { Separator } from "@/components/ui/separator";

/**
 * 견적서 블록 렌더링 컴포넌트
 *
 * InvoiceBlock 타입에 따라 적절한 HTML 요소로 렌더링합니다.
 * 서버 컴포넌트이므로 클라이언트에 JavaScript를 보내지 않습니다.
 *
 * @param block - 렌더링할 블록 데이터
 */
export function InvoiceBlockRenderer({ block }: InvoiceBlockProps) {
  switch (block.type) {
    case "heading":
      return <HeadingBlock content={block.content as string} level={block.level ?? 2} />;
    case "paragraph":
      return <ParagraphBlock content={block.content as string} />;
    case "table":
      return <TableBlock data={block.content as TableData} />;
    case "list":
      return <ListBlock items={block.content as ListItem[]} />;
    case "divider":
      return <Separator className="my-4" />;
    default:
      return null;
  }
}

/** 제목 블록 - h1, h2, h3 레벨에 따라 다른 크기로 렌더링 */
function HeadingBlock({ content, level }: { content: string; level: number }) {
  const styles: Record<number, string> = {
    /* h1: 대제목 - 구분선 포함, 상단 여백 충분히 확보 */
    1: "text-xl font-bold mt-8 mb-3 pb-2 border-b border-gray-200",
    /* h2: 중제목 - 굵은 글씨로 섹션 구분 */
    2: "text-base font-semibold mt-6 mb-2 text-gray-900",
    /* h3: 소제목 - 중간 굵기 */
    3: "text-sm font-semibold mt-4 mb-1.5 text-gray-500 uppercase tracking-wide",
  };

  const Tag = `h${level}` as "h1" | "h2" | "h3";
  return <Tag className={styles[level] ?? styles[2]}>{content}</Tag>;
}

/** 문단 블록 */
function ParagraphBlock({ content }: { content: string }) {
  return (
    <p className="text-sm leading-relaxed text-gray-700 mb-3 whitespace-pre-wrap">
      {content}
    </p>
  );
}

/**
 * 테이블 블록
 * 견적서의 핵심 - 서비스 항목, 금액 등이 여기에 표시됩니다.
 * 정식 견적서 스타일로 모든 셀에 테두리를 적용합니다.
 * bg-gray-100 등 구체적인 색상 클래스를 사용하여 인쇄 시에도 배경색이 유지됩니다.
 */
function TableBlock({ data }: { data: TableData }) {
  const { headers, rows } = data;

  return (
    <div className="my-5 overflow-x-auto">
      <table className="w-full text-sm border-collapse border border-gray-300">
        {/* 헤더가 있는 경우에만 렌더링 */}
        {headers.length > 0 && (
          <thead>
            <tr className="bg-gray-100">
              {headers.map((header, i) => (
                <th
                  key={i}
                  className="border border-gray-300 px-4 py-2.5 text-center font-semibold text-gray-800 text-xs"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx}>
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} className="border border-gray-300 px-4 py-2.5 text-gray-700 text-sm">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 리스트 블록 - 순서 있는(ol) 또는 순서 없는(ul) 리스트 */
function ListBlock({ items }: { items: ListItem[] }) {
  if (items.length === 0) return null;

  // 첫 번째 항목의 ordered 속성으로 리스트 종류 결정
  const isOrdered = items[0].ordered;
  const Tag = isOrdered ? "ol" : "ul";

  return (
    <Tag
      className={`my-3 pl-6 text-sm text-gray-600 space-y-1 ${
        isOrdered ? "list-decimal" : "list-disc"
      }`}
    >
      {items.map((item, i) => (
        <li key={i} className="leading-relaxed">
          {item.text}
        </li>
      ))}
    </Tag>
  );
}
