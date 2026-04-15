import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

/**
 * 루트 레이아웃
 *
 * 모든 페이지에 공통으로 적용되는 최상위 레이아웃입니다.
 * 폰트 설정, HTML lang 속성, 메타데이터 등을 관리합니다.
 *
 * 견적서 앱은 다크모드가 필요하지 않으므로
 * ThemeProvider를 제거하고 라이트 모드만 사용합니다.
 */

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "견적서 뷰어",
  description: "노션으로 작성한 견적서를 웹에서 확인하고 PDF로 다운로드하세요.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
