# 노션 견적서 웹뷰어 MVP PRD

## 목적

노션(Notion)으로 작성한 견적서를 클라이언트(고객)가 별도의 계정 없이 웹 링크 하나로 확인하고 PDF로 다운로드할 수 있는 웹 애플리케이션

**사용자**: 프리랜서, 1인 에이전시 등 노션으로 견적서를 작성하고 클라이언트에게 공유하는 개인 사업자

---

## 사용자 여정

1. 견적서 작성자 (노션)
   - 노션에서 견적서 페이지 작성
   - 노션 페이지 ID를 복사
   - 웹 앱 URL에 페이지 ID를 포함하여 클라이언트에게 공유 링크 전달
   - 예: `https://invoice-web.vercel.app/invoice/[notion-page-id]`

2. 클라이언트 (웹 브라우저)
   - 공유 링크 수신
   - 브라우저에서 링크 열기
     - 정상 로드 → 견적서 웹 뷰 페이지 확인
     - 잘못된 ID / API 오류 → 에러 페이지 표시
   - 견적서 내용 확인 후 PDF 다운로드 버튼 클릭
   - PDF 저장 완료

---

## 기능 명세 (MVP 핵심 기능)

### 1. MVP 핵심 기능

| ID | 기능명 | 설명 | MVP 필수 이유 | 관련 페이지 |
|----|--------|------|--------------|------------|
| **F001** | 노션 페이지 데이터 조회 | 노션 API를 통해 특정 페이지 ID의 블록 데이터를 서버에서 가져옴 | 핵심 콘텐츠 소스 | 견적서 뷰 페이지 |
| **F002** | 견적서 웹 렌더링 | 노션 블록 데이터를 견적서 형태로 파싱하여 웹 화면에 표시 | 클라이언트가 내용을 확인하는 유일한 방법 | 견적서 뷰 페이지 |
| **F003** | PDF 다운로드 | 현재 렌더링된 견적서 화면을 PDF 파일로 변환하여 다운로드 | 클라이언트가 견적서를 보관하는 핵심 기능 | 견적서 뷰 페이지 |
| **F004** | 에러 처리 | 잘못된 페이지 ID, 노션 API 오류, 비공개 페이지 등에 대한 안내 | 잘못된 링크로 접근 시 사용자 혼란 방지 | 에러 페이지 |

### 2. MVP 필수 지원 기능

| ID | 기능명 | 설명 | MVP 필수 이유 | 관련 페이지 |
|----|--------|------|--------------|------------|
| **F010** | 노션 블록 파싱 | paragraph, heading, table, bulleted_list, numbered_list, divider 등 견적서에 필요한 블록 타입 파싱 | F002 구현을 위한 필수 기반 기술 | 견적서 뷰 페이지 |
| **F011** | 인쇄 최적화 스타일 | PDF 출력 시 헤더/푸터 제거, 여백 조정, 페이지 나눔 처리 | PDF 품질 보장 | 견적서 뷰 페이지 |

### 3. MVP 이후 기능 (제외)

- 견적서 목록 관리 페이지 (작성자용 대시보드)
- 견적서 열람 여부 추적 (조회수, 최초 열람 시각)
- 클라이언트 서명 기능
- 견적서 승인/거절 버튼
- 이메일 발송 자동화
- 견적서 유효기간 설정 및 만료 처리
- 커스텀 브랜딩 (로고, 색상)
- 인증/로그인 기능

---

## 메뉴 구조

```
[견적서 뷰어 내비게이션]

공개 접근 (인증 불필요)
├── 견적서 뷰 페이지 (/invoice/[pageId])
│   └── 기능: F001, F002, F003, F010, F011
│       └── PDF 다운로드 버튼 - F003
└── 에러 페이지 (/invoice/[pageId] - 오류 상태)
    └── 기능: F004
```

> 이 프로젝트는 작성자가 링크를 공유하는 단방향 뷰어입니다.
> 별도 내비게이션 메뉴 없이 URL 직접 접근 방식으로 동작합니다.

---

## 페이지별 상세 기능

### 견적서 뷰 페이지

> **구현 기능:** `F001`, `F002`, `F003`, `F010`, `F011` | **인증:** 불필요 (공개 접근)

| 항목 | 내용 |
|------|------|
| **역할** | 노션 페이지 ID를 기반으로 견적서 내용을 렌더링하고, PDF 다운로드를 제공하는 핵심 페이지 |
| **진입 경로** | 작성자가 공유한 URL (`/invoice/[pageId]`) 직접 접근 |
| **사용자 행동** | 견적서 내용을 읽고, PDF 다운로드 버튼을 클릭하여 파일 저장 |
| **주요 기능** | - 노션 API 호출 (서버 사이드, F001)<br>- 노션 블록 → 웹 컴포넌트 파싱 및 렌더링 (F002, F010)<br>- 회사명, 수신자, 항목 테이블, 합계금액 등 견적서 구성요소 표시<br>- 인쇄 최적화 CSS 적용 (F011)<br>- **PDF 다운로드** 버튼 (F003) |
| **다음 이동** | PDF 다운로드 성공 → 파일 저장, 노션 API 오류 / 잘못된 ID → 에러 페이지로 전환 |

---

### 에러 페이지

> **구현 기능:** `F004` | **인증:** 불필요

| 항목 | 내용 |
|------|------|
| **역할** | 잘못된 페이지 ID, 비공개 노션 페이지, API 오류 등 접근 불가 상황을 사용자에게 안내 |
| **진입 경로** | 견적서 뷰 페이지에서 F001 데이터 로드 실패 시 자동 전환 |
| **사용자 행동** | 오류 메시지 확인 후 페이지를 닫거나 작성자에게 문의 |
| **주요 기능** | - 오류 유형별 안내 메시지 표시 (404, API 오류, 권한 없음)<br>- 작성자에게 문의 안내 텍스트 표시 |
| **다음 이동** | 별도 이동 없음 (종료 화면) |

---

## 데이터 모델

이 프로젝트는 자체 데이터베이스를 사용하지 않습니다.
노션 API 응답 데이터를 런타임에 직접 파싱하여 렌더링합니다.

### 노션 API 응답 구조 (참고용)

#### 페이지 메타데이터 (Page Object)

| 필드 | 설명 | 타입 |
|------|------|------|
| id | 노션 페이지 고유 ID | string (UUID) |
| properties | 페이지 제목, 작성일 등 메타 정보 | object |
| created_time | 페이지 생성 시각 | string (ISO 8601) |
| last_edited_time | 마지막 수정 시각 | string (ISO 8601) |

#### 블록 데이터 (Block Object)

| 필드 | 설명 | 타입 |
|------|------|------|
| id | 블록 고유 ID | string (UUID) |
| type | 블록 종류 (paragraph, heading_1~3, table, bulleted_list_item, numbered_list_item, divider 등) | string |
| [type] | 해당 블록 타입의 실제 콘텐츠 (rich_text 배열 등) | object |
| has_children | 하위 블록 존재 여부 | boolean |

### 앱 내부 파싱 모델 (TypeScript 타입)

```typescript
// 견적서 렌더링에 필요한 파싱 결과 타입
type InvoiceBlock = {
  id: string;
  type: 'heading' | 'paragraph' | 'table' | 'list' | 'divider';
  content: string | TableData | ListItem[];
  level?: 1 | 2 | 3; // heading 전용
};

type TableData = {
  headers: string[];
  rows: string[][];
};

type ListItem = {
  text: string;
  ordered: boolean;
};
```

---

## 기술 스택

### 프론트엔드 프레임워크

- **Next.js 16.2.2** (App Router) - 현재 프로젝트 사용 버전 (서버 컴포넌트로 노션 API 호출)
- **TypeScript 5.x** - 타입 안전성 보장
- **React 19.2.4** - UI 라이브러리

### 스타일링 & UI

- **TailwindCSS v4** (설정 파일 없는 새 엔진) - 현재 프로젝트 사용 버전
- **shadcn/ui** - 버튼 등 UI 컴포넌트 (현재 프로젝트 포함)
- **Lucide React** - 아이콘 라이브러리 (현재 프로젝트 포함)

### 노션 연동

- **@notionhq/client** - 노션 공식 JavaScript SDK
  - 서버 사이드 전용 (API 키 노출 방지)
  - `blocks.children.list()` API로 페이지 블록 데이터 조회
  - **설치 필수**: `npm install @notionhq/client` (현재 프로젝트에 미설치 상태)

### PDF 생성

- **브라우저 기본 인쇄 API (`window.print()`)** - 별도 라이브러리 없이 CSS `@media print` 활용
  - 가장 가볍고 폰트/레이아웃 그대로 출력
  - `@page` CSS로 A4 사이즈, 여백 설정
  - 대안: `html2canvas` + `jspdf` (더 세밀한 제어가 필요한 경우)

### 환경변수 관리

- `.env.local` - 노션 API 키 (`NOTION_API_KEY`) 저장
- Next.js 서버 환경변수로 클라이언트에 노출되지 않도록 처리

### 배포

- **Vercel** - Next.js 최적화 배포 플랫폼 (환경변수 설정 지원)

---

## 노션 API 연동 설계

### 사전 조건 (작성자가 설정해야 할 것)

1. 노션에서 Integration(통합) 생성 후 API 키 발급
   - [notion.so/my-integrations](https://www.notion.so/my-integrations) 접속
   - "새 통합" 생성 → API 키 복사
2. 공유할 견적서 페이지에 해당 Integration 연결
   - 페이지 우측 상단 `...` → 연결 → 생성한 Integration 선택
3. 발급받은 API 키를 `.env.local`의 `NOTION_API_KEY`에 저장

### API 호출 흐름

```
클라이언트 브라우저
  → /invoice/[pageId] 요청
  → Next.js 서버 컴포넌트 실행
      ⚠️ Next.js 15+에서 params는 Promise 타입 → await 필수
      const { pageId } = await params
  → @notionhq/client로 노션 API 호출
      blocks.children.list({ block_id: pageId })
      ⚠️ 응답이 페이지네이션됨 → has_more가 true인 동안 반복 호출 필요
  → 블록 중 table 타입 발견 시 추가 API 호출
      blocks.children.list({ block_id: tableBlockId })
      → table_row 자식 블록을 별도로 가져와야 테이블 데이터 렌더링 가능
  → 블록 데이터 파싱 (InvoiceBlock[] 변환)
  → 렌더링된 HTML 반환 (SSR)
```

#### [중요] Next.js 15+ params 처리

Next.js 15 이상에서 동적 라우트의 `params`는 **Promise 타입**으로 변경되었습니다.
반드시 `await`로 꺼내야 합니다.

```typescript
// ❌ 잘못된 방식 — 런타임 에러 발생
export default async function InvoicePage({ params }: { params: { pageId: string } }) {
  const pageId = params.pageId
}

// ✅ 올바른 방식
export default async function InvoicePage({ params }: { params: Promise<{ pageId: string }> }) {
  const { pageId } = await params
}
```

#### [중요] 노션 블록 페이지네이션 및 테이블 재귀 조회

노션 API는 한 번에 모든 블록을 반환하지 않습니다. `has_more`가 `true`이면 `next_cursor`를 이용해 반복 호출해야 합니다.
또한 테이블(table) 블록의 행 데이터(table_row)는 **자식 블록**으로 존재하므로 별도 API 호출이 필수입니다.

```typescript
// lib/notion.ts 구현 시 반드시 포함해야 할 로직

// 1. 페이지네이션 처리: 모든 블록을 가져오는 루프
async function getAllBlocks(blockId: string) {
  const blocks = []
  let cursor: string | undefined = undefined

  do {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      start_cursor: cursor,
    })
    blocks.push(...response.results)
    cursor = response.has_more ? response.next_cursor ?? undefined : undefined
  } while (cursor)

  return blocks
}

// 2. 테이블 블록 발견 시 자식(table_row) 별도 조회
// table 블록만으로는 행 데이터가 없음 — children API를 추가 호출해야 함
```

### 주요 노션 API 엔드포인트

| 목적 | 메서드 | 엔드포인트 |
|------|--------|-----------|
| 페이지 메타 조회 | GET | `GET /pages/{page_id}` |
| 페이지 블록 조회 | GET | `GET /blocks/{block_id}/children` |
| 중첩 블록 조회 | GET | `GET /blocks/{block_id}/children` (재귀 호출) |

---

## 비기능 요구사항

| 항목 | 목표 |
|------|------|
| 보안 | 노션 API 키는 서버 환경변수로만 관리, 클라이언트에 절대 노출 금지 |
| 접근성 | 로그인 없이 URL만으로 견적서 확인 가능 |
| 인쇄 품질 | PDF 출력 시 A4 기준 1~2페이지 이내, 레이아웃 깨짐 없어야 함 |
| 오류 처리 | API 오류 / 잘못된 ID / 비공개 페이지 시 친절한 에러 메시지 표시 |
| 로딩 속도 | 서버 사이드 렌더링(SSR)으로 초기 렌더링 빠르게 제공 |

---

## 파일 구조 (예상)

```
app/
├── invoice/
│   └── [pageId]/
│       └── page.tsx          # 견적서 뷰 페이지 (서버 컴포넌트)
├── layout.tsx
└── globals.css

components/
├── invoice/
│   ├── InvoiceView.tsx       # 견적서 전체 레이아웃
│   ├── InvoiceBlock.tsx      # 노션 블록별 렌더링 컴포넌트
│   └── PdfDownloadButton.tsx # PDF 다운로드 버튼 (클라이언트 컴포넌트)
└── ui/                       # shadcn/ui 컴포넌트

lib/
├── notion.ts                 # 노션 API 클라이언트 초기화 및 데이터 조회 함수
└── parseBlocks.ts            # 노션 블록 → InvoiceBlock 파싱 로직

.env.local
├── NOTION_API_KEY=secret_xxx
```

---

## MVP 개발 순서 (참고)

이 항목은 PRD 범위를 벗어나지만, 1인 개발자 기준으로 아래 순서로 진행하면 효율적입니다.

1. **노션 API 연동 테스트** - `lib/notion.ts` 작성, 실제 페이지 데이터 콘솔 출력 확인
2. **블록 파싱 로직** - `lib/parseBlocks.ts` 작성, 텍스트/표/목록 파싱
3. **기본 렌더링 컴포넌트** - `InvoiceView.tsx`, `InvoiceBlock.tsx` 작성
4. **견적서 뷰 페이지** - `app/invoice/[pageId]/page.tsx` 서버 컴포넌트 연결
5. **PDF 다운로드** - `PdfDownloadButton.tsx` + `@media print` CSS 적용
6. **에러 처리** - API 오류 케이스별 에러 UI 추가
7. **배포** - Vercel에 배포, 환경변수 설정

---

## MVP 이후 확장 기능

| 기능 | 설명 |
|------|------|
| 열람 추적 | 클라이언트가 링크를 처음 열람한 시각 기록 (Supabase 연동) |
| 견적서 목록 | 작성자 로그인 후 공유한 견적서 목록 및 열람 여부 확인 |
| 클라이언트 서명 | 온라인 서명 기능 (견적서 승인 의사 표현) |
| 유효기간 | 견적서 만료일 설정, 만료 시 접근 차단 |
| 커스텀 브랜딩 | 회사 로고, 색상 테마 적용 |
| 이메일 발송 | 링크를 이메일로 직접 발송 (Resend 연동) |
| 다국어 지원 | 영어, 일본어 등 견적서 언어 전환 |
