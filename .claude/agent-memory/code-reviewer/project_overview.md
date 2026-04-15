---
name: Project Overview
description: Next.js 스타터킷 프로젝트의 기술 스택 및 구조 개요
type: project
---

Next.js 16.2.2 App Router 기반 스타터킷 프로젝트.

**Why:** 초보 개발자 교육용 스타터킷으로, 실무 패턴을 학습할 수 있도록 설계됨.

**How to apply:** 코드 리뷰 시 Next.js App Router 최신 컨벤션 기준으로 검토. 초보자 대상이므로 설명을 친절하고 상세하게 작성.

## 기술 스택
- Next.js 16.2.2 (App Router)
- shadcn/ui (radix-nova 스타일)
- Tailwind CSS 4
- TypeScript
- react-hook-form + zod (폼 검증)
- sonner (토스트 알림)
- lucide-react (아이콘)

## 프로젝트 구조
- `app/(dashboard)/dashboard/*` — 대시보드 페이지들 (Server Component)
- `app/(auth)/*` — 인증 페이지들 (login, register)
- `components/forms/` — 클라이언트 폼 컴포넌트 (LoginForm, RegisterForm)
- `components/layout/` — 레이아웃 컴포넌트 (Navbar, MobileNav)
- `components/shared/` — 공유 컴포넌트 (StatCard, OverviewChart, ThemeToggle)
- `lib/validations/auth.ts` — zod 스키마 (loginSchema, registerSchema)
