---
name: Recurring Issues
description: 이 프로젝트에서 반복적으로 발견된 코드 패턴 및 개선 필요 영역
type: project
---

## 반복적으로 발견된 패턴

**Why:** 첫 번째 전체 코드 리뷰(2026-04-11) 세션에서 발견된 패턴들.

**How to apply:** 향후 리뷰 시 이 항목들을 우선적으로 확인.

### 1. metadata 누락
- 모든 page.tsx 파일에 `export const metadata: Metadata` 선언 없음
- Next.js App Router에서 SEO를 위해 각 페이지에 metadata 선언 권장

### 2. console.log 미제거
- `components/forms/login-form.tsx`, `components/forms/register-form.tsx` 모두 onSubmit에 `console.log(values)` 잔존
- 민감한 사용자 입력(이메일, 비밀번호)이 콘솔에 출력될 수 있음

### 3. 하드코딩된 목업 데이터
- 대시보드 페이지들(analytics, users, settings)에 하드코딩된 데이터 사용
- 실제 서비스화 시 API/데이터베이스 연동 필요

### 4. 접근성(a11y) 이슈
- `docs/page.tsx`: 클릭 가능한 Card/li에 role, tabIndex, onKeyDown 없음
- `settings/page.tsx`: 알림 "켜기" 버튼이 실제 상태를 반영하지 않는 토글 역할 (Switch 컴포넌트 사용 권장)
- `analytics/page.tsx`: 진행률 바에 aria-label 없음

### 5. 에러 처리 부재
- LoginForm, RegisterForm의 onSubmit에 try-catch 없음
- API 실패 시 사용자에게 적절한 에러 피드백 없음

### 6. login/page.tsx의 중복 링크
- "회원가입" 링크가 CardAction과 CardFooter 두 곳에 존재

### 7. settings/page.tsx의 비밀번호 입력 필드
- `<Input type="password">` 직접 사용 (react-hook-form 연동 없음)
- 폼 제출 로직 없음 — UI만 존재하는 상태
