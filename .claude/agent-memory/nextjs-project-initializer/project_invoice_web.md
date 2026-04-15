---
name: Invoice Web 프로젝트 개요
description: 노션 견적서 웹뷰어 MVP - Next.js 16 + Notion API 기반, 프로젝트 초기화 완료 상태
type: project
---

노션(Notion) 견적서를 웹 링크로 공유하고 PDF 다운로드할 수 있는 웹뷰어 MVP.

**Why:** 클라이언트가 별도 계정 없이 웹 링크 하나로 견적서를 확인하고 PDF 저장 가능하게 하기 위함.

**How to apply:**
- 핵심 라우트는 `/invoice/[pageId]` (서버 컴포넌트에서 노션 API 호출)
- PDF는 `window.print()` + `@media print` CSS로 처리 (별도 라이브러리 없음)
- NOTION_API_KEY는 서버 환경변수로만 관리, 클라이언트 노출 금지
- Next.js 16에서 동적 라우트 params는 Promise 타입이므로 `await params` 필수
- shadcn/ui 스타일은 radix-nova, TailwindCSS v4 (설정 파일 없는 새 엔진)
