import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints/common";

/**
 * 견적서 블록 타입 정의
 *
 * 노션(Notion) API에서 받아온 블록 데이터를
 * 우리 앱에서 사용할 수 있는 형태로 변환한 타입입니다.
 *
 * 예시: 노션의 heading_2 블록 → { type: 'heading', level: 2, content: '제목' }
 */

/** 견적서를 구성하는 개별 블록 (제목, 문단, 테이블 등) */
export type InvoiceBlock = {
  /** 노션 블록 고유 ID */
  id: string;
  /** 블록의 종류 */
  type: "heading" | "paragraph" | "table" | "list" | "divider";
  /** 블록의 실제 내용 (타입에 따라 다른 형태) */
  content: string | TableData | ListItem[];
  /** 제목 블록일 경우 레벨 (h1, h2, h3) */
  level?: 1 | 2 | 3;
};

/** 테이블 데이터 구조 */
export type TableData = {
  /** 테이블 헤더 (첫 번째 행) */
  headers: string[];
  /** 테이블 본문 행들 */
  rows: string[][];
};

/** 리스트 항목 */
export type ListItem = {
  /** 리스트 항목 텍스트 */
  text: string;
  /** true면 순서 있는 리스트(1, 2, 3...), false면 순서 없는 리스트(점) */
  ordered: boolean;
};

/** 노션 페이지 메타데이터 (제목 등) */
export type NotionPageMeta = {
  /** 페이지 제목 */
  title: string;
  /** 페이지 아이콘 (이모지 등) */
  icon?: string;
  /** 페이지 마지막 수정일 */
  lastEditedTime: string;
  /** 데이터베이스 속성 (금액, 날짜, 클라이언트 등 DB 컬럼 값) */
  properties?: PageObjectResponse["properties"];
};

/**
 * 에러 타입 정의
 *
 * 노션 API 호출 또는 페이지 접근 시 발생할 수 있는 에러를 구분합니다.
 * - not_found: 잘못된 페이지 ID (존재하지 않는 페이지)
 * - unauthorized: API 키 인증 실패
 * - rate_limited: API 요청 한도 초과
 * - api_error: 노션 API 서버 오류
 * - unknown: 그 외 예상치 못한 오류
 */
export type InvoiceError = {
  /** 에러 종류 코드 */
  code: "not_found" | "unauthorized" | "rate_limited" | "api_error" | "unknown";
  /** 사용자에게 표시할 에러 메시지 */
  message: string;
};

/**
 * relation 속성의 연결된 페이지 제목 맵
 * key: 속성 이름(컬럼명), value: 연결된 페이지 제목 배열
 *
 * 예시: { "항목": ["디자인 작업", "개발 작업"] }
 */
export type RelationTitles = Record<string, string[]>;

/** InvoiceView 컴포넌트 Props */
export type InvoiceViewProps = {
  /** 노션 페이지 메타데이터 (제목, 아이콘, 수정일) */
  meta: NotionPageMeta;
  /** 견적서 본문 블록 배열 */
  blocks: InvoiceBlock[];
  /** relation 속성의 연결된 페이지 제목 맵 (항목명 표시용) */
  relationTitles?: RelationTitles;
};

/** InvoiceBlock 렌더러 컴포넌트 Props */
export type InvoiceBlockProps = {
  /** 렌더링할 블록 데이터 */
  block: InvoiceBlock;
};

/** PDF 다운로드 버튼 컴포넌트 Props */
export type PdfDownloadButtonProps = {
  /** 인쇄 시 문서 제목으로 사용될 견적서 제목 */
  title: string;
};

/**
 * 노션 데이터베이스의 견적서 목록 항목
 *
 * 노션 DB의 각 행(레코드)을 앱에서 사용할 수 있는 형태로 변환한 타입입니다.
 * 각 항목은 노션 페이지이므로 pageId로 /invoice/[pageId] 뷰에 접근할 수 있습니다.
 */
export type InvoiceListItem = {
  /** 노션 페이지 ID — /invoice/[pageId] URL에 사용 */
  pageId: string;
  /** 견적서 제목 (DB title 속성) */
  title: string;
  /** 클라이언트(수신자) 이름 (DB 속성, 없을 수 있음) */
  clientName?: string;
  /** 견적 금액 (DB 속성, 없을 수 있음) */
  amount?: string;
  /** 견적서 상태 (예: 작성중, 발송완료, 승인됨) */
  status?: string;
  /** 페이지 마지막 수정일 */
  lastEditedTime: string;
};
