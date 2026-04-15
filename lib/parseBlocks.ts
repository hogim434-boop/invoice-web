import type { BlockObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import type { InvoiceBlock, TableData, ListItem } from "@/types/invoice";
import { fetchTableRows } from "@/lib/notion";

/**
 * 노션 블록 → InvoiceBlock 파싱(변환) 모듈
 *
 * 노션 API가 반환하는 복잡한 블록 데이터를
 * 우리 앱에서 렌더링하기 쉬운 단순한 형태로 변환합니다.
 *
 * 예시 변환:
 * 노션 heading_2 블록 → { type: 'heading', level: 2, content: '서비스 항목' }
 * 노션 table 블록     → { type: 'table', content: { headers: [...], rows: [...] } }
 */

/**
 * 노션 "Rich Text" 배열에서 순수 텍스트를 추출합니다.
 *
 * 노션은 텍스트를 [{text: {content: "안녕"}, bold: true}, ...] 형태로 저장합니다.
 * 이 함수는 모든 조각을 하나의 문자열로 합칩니다.
 *
 * @param richText - 노션 Rich Text 배열
 * @returns 합쳐진 순수 텍스트 문자열
 */
function extractPlainText(
  richText: Array<{ plain_text: string }>
): string {
  return richText.map((rt) => rt.plain_text).join("");
}

/**
 * 노션 블록 배열을 InvoiceBlock 배열로 변환합니다.
 *
 * 지원하는 블록 타입:
 * - heading_1, heading_2, heading_3 → 제목
 * - paragraph → 문단
 * - table → 테이블 (자식 행 데이터를 추가 API 호출로 가져옴)
 * - bulleted_list_item → 순서 없는 리스트
 * - numbered_list_item → 순서 있는 리스트
 * - divider → 구분선
 *
 * @param blocks - 노션 API에서 받은 블록 배열
 * @returns 변환된 InvoiceBlock 배열
 */
export async function parseBlocks(
  blocks: BlockObjectResponse[]
): Promise<InvoiceBlock[]> {
  const result: InvoiceBlock[] = [];

  for (const block of blocks) {
    const parsed = await parseSingleBlock(block);
    if (parsed) {
      result.push(parsed);
    }
  }

  // 연속된 리스트 항목들을 하나의 리스트 블록으로 그룹화
  return groupListItems(result);
}

/**
 * 단일 노션 블록을 InvoiceBlock으로 변환합니다.
 * 지원하지 않는 블록 타입은 null을 반환하여 무시합니다.
 */
async function parseSingleBlock(
  block: BlockObjectResponse
): Promise<InvoiceBlock | null> {
  switch (block.type) {
    // 제목 블록 (h1, h2, h3)
    case "heading_1":
      return {
        id: block.id,
        type: "heading",
        content: extractPlainText(block.heading_1.rich_text),
        level: 1,
      };
    case "heading_2":
      return {
        id: block.id,
        type: "heading",
        content: extractPlainText(block.heading_2.rich_text),
        level: 2,
      };
    case "heading_3":
      return {
        id: block.id,
        type: "heading",
        content: extractPlainText(block.heading_3.rich_text),
        level: 3,
      };

    // 문단 블록 - 빈 문단은 무시
    case "paragraph": {
      const text = extractPlainText(block.paragraph.rich_text);
      if (!text.trim()) return null;
      return {
        id: block.id,
        type: "paragraph",
        content: text,
      };
    }

    // 테이블 블록 - 자식 행(table_row)을 별도 API 호출로 가져옴
    case "table": {
      const tableData = await parseTableBlock(block);
      return {
        id: block.id,
        type: "table",
        content: tableData,
      };
    }

    // 순서 없는 리스트 (점으로 표시되는 리스트)
    case "bulleted_list_item":
      return {
        id: block.id,
        type: "list",
        content: [
          {
            text: extractPlainText(block.bulleted_list_item.rich_text),
            ordered: false,
          },
        ],
      };

    // 순서 있는 리스트 (1, 2, 3으로 표시되는 리스트)
    case "numbered_list_item":
      return {
        id: block.id,
        type: "list",
        content: [
          {
            text: extractPlainText(block.numbered_list_item.rich_text),
            ordered: true,
          },
        ],
      };

    // 구분선
    case "divider":
      return {
        id: block.id,
        type: "divider",
        content: "",
      };

    // 지원하지 않는 블록 타입은 무시
    default:
      return null;
  }
}

/**
 * 테이블 블록의 행 데이터를 파싱합니다.
 *
 * 노션 테이블 구조:
 * - table 블록 (부모) → has_column_header 속성으로 헤더 유무 확인
 *   - table_row 블록 (자식들) → 각 행의 셀 데이터
 *
 * @param block - 노션 테이블 블록
 * @returns 파싱된 테이블 데이터 (헤더 + 행들)
 */
async function parseTableBlock(
  block: BlockObjectResponse & { type: "table" }
): Promise<TableData> {
  // 테이블의 자식 블록(행들)을 가져옴
  const rowBlocks = await fetchTableRows(block.id);

  const hasHeader = block.table.has_column_header;
  const allRows: string[][] = [];

  for (const row of rowBlocks) {
    if (row.type !== "table_row") continue;

    // 각 셀의 텍스트를 추출
    const cells = row.table_row.cells.map((cell) =>
      cell.map((rt) => rt.plain_text).join("")
    );
    allRows.push(cells);
  }

  // 첫 번째 행이 헤더인 경우 분리
  if (hasHeader && allRows.length > 0) {
    const [headers, ...rows] = allRows;
    return { headers, rows };
  }

  // 헤더가 없는 경우 빈 헤더 배열 사용
  return { headers: [], rows: allRows };
}

/**
 * 연속된 리스트 항목들을 하나의 리스트 블록으로 그룹화합니다.
 *
 * 노션 API는 리스트 항목을 각각 별도 블록으로 반환합니다.
 * 예: [list항목1, list항목2, paragraph, list항목3]
 * → [list[항목1,항목2], paragraph, list[항목3]]
 *
 * 이렇게 그룹화하면 렌더링할 때 <ul>/<ol> 태그 하나로 묶을 수 있습니다.
 */
function groupListItems(blocks: InvoiceBlock[]): InvoiceBlock[] {
  const grouped: InvoiceBlock[] = [];

  for (const block of blocks) {
    if (block.type !== "list") {
      grouped.push(block);
      continue;
    }

    // 이전 블록이 같은 타입의 리스트이면 합치기
    const prev = grouped[grouped.length - 1];
    const currentItems = block.content as ListItem[];
    const currentOrdered = currentItems[0]?.ordered ?? false;

    if (prev?.type === "list") {
      const prevItems = prev.content as ListItem[];
      const prevOrdered = prevItems[0]?.ordered ?? false;

      // 같은 종류의 리스트(순서 있는/없는)일 때만 합침
      if (prevOrdered === currentOrdered) {
        prevItems.push(...currentItems);
        continue;
      }
    }

    grouped.push(block);
  }

  return grouped;
}
