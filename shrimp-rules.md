# Development Guidelines — invoice-web

## 1. Project Overview

- **목적**: 노션(Notion) 페이지 ID를 URL 파라미터로 받아 견적서를 웹으로 렌더링하고 PDF 다운로드를 제공하는 뷰어 앱
- **기술 스택**: Next.js 16.2.2 (App Router) · React 19.2.4 · TypeScript 5 · TailwindCSS v4 · shadcn/ui v4 · @notionhq/client
- **데이터 소스**: 노션 API 단독 (자체 DB 없음)
- **배포**: Vercel

---

## 2. 디렉토리 구조 및 모듈 역할

```
app/
  layout.tsx                    # 루트 레이아웃 (폰트, 메타데이터)
  globals.css                   # 전역 스타일 + @media print 정의
  page.tsx                      # 루트 안내 페이지 (기능 없음)
  not-found.tsx                 # 글로벌 404
  invoice/[pageId]/
    page.tsx                    # 견적서 뷰 서버 컴포넌트 (핵심 라우트)
    error.tsx                   # 에러 바운더리 (클라이언트 컴포넌트)
    loading.tsx                 # 로딩 스켈레톤
    not-found.tsx               # 페이지 미발견 UI

components/
  invoice/
    InvoiceView.tsx             # 견적서 전체 레이아웃 (서버 컴포넌트)
    InvoiceBlock.tsx            # 블록 타입별 렌더러 (서버 컴포넌트)
    PdfDownloadButton.tsx       # PDF 버튼 (유일한 클라이언트 컴포넌트)
  ui/                           # shadcn/ui 자동 생성 컴포넌트 전용

lib/
  notion.ts                     # 노션 API 클라이언트 — 서버 전용
  parseBlocks.ts                # 노션 BlockObjectResponse → InvoiceBlock 변환
  utils.ts                      # cn() 유틸리티

types/
  invoice.ts                    # InvoiceBlock · TableData · ListItem · NotionPageMeta
```

---

## 3. 보안 규칙 (CRITICAL)

- **`lib/notion.ts`에 절대 `'use client'` 지시어 추가 금지**
  - `NOTION_API_KEY` 환경변수가 클라이언트 번들에 노출됨
  - 이 파일은 서버 컴포넌트 및 서버 함수에서만 import
- **`NOTION_API_KEY`는 `.env.local`에만 저장** — `NEXT_PUBLIC_` 접두사 절대 사용 금지
- 환경변수를 클라이언트로 전달할 필요가 생기면 서버 컴포넌트에서 props로 내려보낼 것

---

## 4. Next.js 16 (15+) 핵심 규칙

### 동적 라우트 params 처리

```typescript
// ❌ 금지 — 런타임 에러 발생
type PageProps = { params: { pageId: string } }
const pageId = params.pageId

// ✅ 필수 — params는 Promise 타입
type PageProps = { params: Promise<{ pageId: string }> }
const { pageId } = await params
```

- `generateMetadata`와 `Page` 컴포넌트 모두 `await params` 적용

### 서버/클라이언트 컴포넌트 기본 원칙

- 모든 컴포넌트는 **서버 컴포넌트가 기본값**
- `'use client'` 추가 조건: `window`, `document`, `useState`, `useEffect`, 이벤트 핸들러 사용 시만
- 현재 클라이언트 컴포넌트: `PdfDownloadButton.tsx` 단 하나

---

## 5. 타입-파서-렌더러 삼중 연동 규칙 (CRITICAL)

새로운 노션 블록 타입 지원 추가 시 **아래 3개 파일을 반드시 동시에 수정**:

| 순서 | 파일 | 수정 내용 |
|------|------|----------|
| 1 | `types/invoice.ts` | `InvoiceBlock.type` 유니언에 새 타입 추가 |
| 2 | `lib/parseBlocks.ts` | `parseSingleBlock()` switch문에 case 추가 |
| 3 | `components/invoice/InvoiceBlock.tsx` | `InvoiceBlockRenderer` switch문에 case 추가 |

**예시** — `callout` 블록 추가 시:
```typescript
// 1. types/invoice.ts
type: "heading" | "paragraph" | "table" | "list" | "divider" | "callout"

// 2. lib/parseBlocks.ts — parseSingleBlock()
case "callout":
  return { id: block.id, type: "callout", content: extractPlainText(block.callout.rich_text) }

// 3. components/invoice/InvoiceBlock.tsx — InvoiceBlockRenderer
case "callout":
  return <CalloutBlock content={block.content as string} />
```

---

## 6. 노션 API 규칙

### 페이지네이션 유지 필수

- `lib/notion.ts`의 `fetchAllBlocks()`는 `has_more` 루프 방식 유지
- 루프 제거 또는 단순 1회 호출로 교체 **금지** (100개 초과 블록 데이터 유실)

### 테이블 블록 처리

- `table` 블록의 행 데이터(`table_row`)는 자식 블록으로 존재 → `fetchTableRows()` 별도 호출 필수
- `table` 블록 자체에는 행 데이터 없음

### 에러 처리 패턴

```typescript
// app/invoice/[pageId]/page.tsx 패턴 유지
try {
  // 노션 API 호출
} catch (error) {
  const isNotFound = error instanceof Error &&
    (error.message.includes("Could not find") || error.message.includes("object_not_found"))
  if (isNotFound) notFound()  // → not-found.tsx 렌더링
  throw error                  // → error.tsx 렌더링
}
```

---

## 7. 스타일링 규칙

### TailwindCSS v4

- `tailwind.config.js` 파일 없음 — 생성 **금지**
- 테마 커스터마이징은 `app/globals.css`의 `@theme inline {}` 블록에서만 수행
- CSS 변수 추가 시 `:root {}` 및 `.dark {}` 양쪽 모두 정의

### 인쇄(PDF) 스타일

- `@media print` 규칙은 `app/globals.css`에만 작성
- 인쇄 시 숨길 요소: `className="no-print"` 또는 `data-no-print` 속성 사용
- 인쇄 시 카드 테두리/그림자 제거: `className="print-clean"` 사용
- 새로운 print 전용 CSS 추가 시 globals.css의 `@media print {}` 블록 내부에 추가

### shadcn/ui 컴포넌트 추가

```bash
npx shadcn add [component-name]
# 생성 위치: components/ui/ (자동)
```

- `components/ui/` — shadcn 자동 생성 파일만 위치, 직접 수정 최소화
- `components/invoice/` — 비즈니스 로직 컴포넌트 위치

---

## 8. 컴포넌트 작성 규칙

- 컴포넌트 파일명: PascalCase (`InvoiceView.tsx`)
- 함수명: PascalCase (컴포넌트), camelCase (헬퍼 함수)
- shadcn 이외의 외부 UI 라이브러리 신규 추가 전 검토 필요
- PDF 생성 라이브러리(`html2canvas`, `jspdf` 등) 추가 **금지** — `window.print()` 방식 유지

---

## 9. 데이터 흐름 (수정 금지 구조)

```
브라우저 → /invoice/[pageId]
  → app/invoice/[pageId]/page.tsx (서버 컴포넌트)
      ↓ await params
      ↓ Promise.all([fetchPageMeta, fetchAllBlocks])  ← lib/notion.ts
      ↓ parseBlocks(rawBlocks)                        ← lib/parseBlocks.ts
      ↓ <InvoiceView meta={} blocks={} />             ← components/invoice/InvoiceView.tsx
          ↓ blocks.map → <InvoiceBlockRenderer />      ← components/invoice/InvoiceBlock.tsx
          ↓ <PdfDownloadButton />                      ← 클라이언트 컴포넌트
```

---

## 10. 금지 사항

| 금지 | 이유 |
|------|------|
| `lib/notion.ts`에 `'use client'` 추가 | API 키 클라이언트 노출 |
| `NEXT_PUBLIC_NOTION_API_KEY` 환경변수 사용 | API 키 클라이언트 노출 |
| `params.pageId` 직접 접근 (await 없이) | Next.js 16 런타임 에러 |
| `tailwind.config.js` 생성 | TailwindCSS v4는 config 파일 방식 미사용 |
| `@media print` 를 컴포넌트 파일에 작성 | globals.css 중앙화 원칙 |
| PDF 라이브러리 추가 (`html2canvas` 등) | `window.print()` 방식이 확정된 구현 |
| `components/ui/` 파일 직접 편집 | shadcn 재생성 시 덮어쓰임 |
| 자체 DB(Supabase 등) 연결 | MVP 범위 초과, PRD 명시 외 기능 |
| `fetchAllBlocks` 루프 제거 | 100개 초과 블록 유실 |
