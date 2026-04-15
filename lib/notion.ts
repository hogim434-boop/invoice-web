import { Client } from "@notionhq/client";
import type {
  BlockObjectResponse,
  PartialBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints/common";
import type { InvoiceListItem } from "@/types/invoice";

/**
 * 노션(Notion) API 클라이언트 초기화 및 데이터 조회 모듈
 *
 * 이 파일은 서버 컴포넌트에서만 사용됩니다.
 * NOTION_API_KEY 환경변수가 클라이언트에 노출되지 않도록
 * 'use client' 지시어를 절대 추가하지 마세요.
 */

/**
 * 노션 API 클라이언트 인스턴스
 * 환경변수에서 API 키를 읽어 초기화합니다.
 */
const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

/**
 * 노션 페이지의 모든 블록(내용)을 가져옵니다.
 *
 * 노션 API는 한 번에 최대 100개의 블록만 반환하므로,
 * 블록이 100개 이상이면 "페이지네이션"으로 나머지를 추가 요청합니다.
 * (페이지네이션: 데이터를 여러 번에 나눠서 가져오는 방식)
 *
 * @param blockId - 노션 페이지 ID (URL에서 확인 가능)
 * @returns 해당 페이지의 모든 블록 목록
 */
export async function fetchAllBlocks(
  blockId: string
): Promise<BlockObjectResponse[]> {
  const blocks: BlockObjectResponse[] = [];
  let cursor: string | undefined = undefined;

  // has_more가 false가 될 때까지 반복 요청
  do {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      start_cursor: cursor,
      page_size: 100, // 한 번에 가져올 최대 블록 수
    });

    // 실제 블록 데이터만 필터링 (partial 블록 제외)
    const fullBlocks = response.results.filter(
      (block): block is BlockObjectResponse => "type" in block
    );
    blocks.push(...fullBlocks);

    // 다음 페이지가 있으면 커서 업데이트
    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return blocks;
}

/**
 * 테이블 블록의 행(row) 데이터를 가져옵니다.
 *
 * 노션의 테이블은 "table" 블록 안에 "table_row" 자식 블록이 있는 구조입니다.
 * 테이블 블록 자체에는 행 데이터가 없으므로, 별도 API 호출이 필요합니다.
 *
 * @param tableBlockId - 테이블 블록의 ID
 * @returns 테이블 행 블록 목록
 */
export async function fetchTableRows(
  tableBlockId: string
): Promise<BlockObjectResponse[]> {
  // 테이블의 자식 블록(행들)을 가져옴 - 페이지네이션 지원
  return fetchAllBlocks(tableBlockId);
}

/**
 * 노션 데이터베이스에서 견적서 목록을 가져옵니다.
 *
 * NOTION_DATABASE_ID 환경변수에 설정된 데이터베이스를 조회합니다.
 * DB의 각 행(레코드)이 견적서 1건이며, 각 항목의 pageId로
 * /invoice/[pageId] 뷰에 접근할 수 있습니다.
 *
 * @returns 견적서 목록 배열 (최신순 정렬)
 */
export async function fetchInvoiceList(databaseId: string): Promise<InvoiceListItem[]> {
  if (!databaseId) {
    throw new Error("데이터베이스 ID가 입력되지 않았습니다.");
  }

  const apiKey = process.env.NOTION_API_KEY;
  if (!apiKey) {
    throw new Error("NOTION_API_KEY 환경변수가 설정되지 않았습니다.");
  }

  // @notionhq/client v5에서 databases.query가 제거되어
  // 공식 REST API를 fetch로 직접 호출합니다
  const res = await fetch(
    `https://api.notion.com/v1/databases/${databaseId}/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sorts: [{ timestamp: "last_edited_time", direction: "descending" }],
        page_size: 100,
      }),
      // 캐시 없이 항상 최신 데이터 사용
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = (err as { message?: string }).message ?? res.statusText;
    throw new Error(msg);
  }

  const data = await res.json() as { results: PageObjectResponse[] };

  // DB 각 행을 InvoiceListItem 형태로 변환
  return data.results
    .filter((page): page is PageObjectResponse => "properties" in page) // 완전한 페이지 객체만 처리
    .map((page) => {
      const props = page.properties;

      // 제목 추출 (title 타입 속성)
      let title = "제목 없음";
      for (const prop of Object.values(props)) {
        if (prop.type === "title" && prop.title.length > 0) {
          title = prop.title.map((t) => t.plain_text).join("");
          break;
        }
      }

      // 클라이언트명 추출 (rich_text 타입의 "클라이언트" 또는 "Client" 속성)
      const clientProp =
        props["클라이언트"] ?? props["Client"] ?? props["client"];
      const clientName =
        clientProp?.type === "rich_text"
          ? clientProp.rich_text.map((t) => t.plain_text).join("")
          : undefined;

      // 금액 추출 (number 타입의 "금액" 또는 "Amount" 속성)
      const amountProp =
        props["금액"] ?? props["Amount"] ?? props["amount"];
      const amount =
        amountProp?.type === "number" && amountProp.number !== null
          ? amountProp.number.toLocaleString("ko-KR") + "원"
          : undefined;

      // 상태 추출 (select 타입의 "상태" 또는 "Status" 속성)
      const statusProp =
        props["상태"] ?? props["Status"] ?? props["status"];
      const status =
        statusProp?.type === "select"
          ? (statusProp.select?.name ?? undefined)
          : undefined;

      return {
        pageId: page.id,
        title,
        clientName: clientName || undefined,
        amount: amount || undefined,
        status: status || undefined,
        lastEditedTime: page.last_edited_time,
      } satisfies InvoiceListItem;
    });
}

/**
 * 노션 페이지의 제목만 가져옵니다.
 * relation 속성의 연결된 페이지 이름을 표시할 때 사용합니다.
 *
 * @param pageId - 노션 페이지 ID
 * @returns 페이지 제목 문자열
 */
export async function fetchPageTitle(pageId: string): Promise<string> {
  try {
    const page = await notion.pages.retrieve({ page_id: pageId });
    if (!("properties" in page)) return pageId;

    for (const prop of Object.values(page.properties)) {
      if (prop.type === "title" && prop.title.length > 0) {
        return prop.title.map((t) => t.plain_text).join("");
      }
    }
    return pageId;
  } catch {
    return pageId;
  }
}

/**
 * relation 속성의 연결된 페이지들의 제목을 가져옵니다.
 * 여러 페이지를 병렬로 조회하여 성능을 최적화합니다.
 *
 * @param relationIds - 연결된 노션 페이지 ID 배열
 * @returns 페이지 제목 배열
 */
export async function fetchRelationTitles(
  relationIds: string[]
): Promise<string[]> {
  return Promise.all(relationIds.map((id) => fetchPageTitle(id)));
}

/**
 * 노션 페이지의 메타데이터(제목, 아이콘, 수정일)를 가져옵니다.
 *
 * @param pageId - 노션 페이지 ID
 * @returns 페이지 제목, 아이콘, 마지막 수정일
 */
export async function fetchPageMeta(pageId: string) {
  const page = await notion.pages.retrieve({ page_id: pageId });

  // 페이지 객체에서 필요한 정보 추출
  if (!("properties" in page)) {
    return { title: "견적서", icon: undefined, lastEditedTime: "", properties: {} };
  }

  // 제목 속성 찾기 - 노션 페이지의 "title" 타입 속성에서 제목을 추출
  let title = "견적서";
  for (const prop of Object.values(page.properties)) {
    if (prop.type === "title" && prop.title.length > 0) {
      title = prop.title.map((t) => t.plain_text).join("");
      break;
    }
  }

  // 아이콘 추출 (이모지인 경우만)
  const icon =
    page.icon?.type === "emoji" ? page.icon.emoji : undefined;

  return {
    title,
    icon,
    lastEditedTime: page.last_edited_time,
    // 데이터베이스의 모든 속성(컬럼 값)을 함께 반환
    properties: page.properties,
  };
}
