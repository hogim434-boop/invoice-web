"use client";

/**
 * PDF 다운로드 버튼 (클라이언트 컴포넌트)
 *
 * html2pdf.js를 사용하여 견적서를 실제 PDF 파일로 저장합니다.
 * 브라우저 인쇄 대화상자 없이 바로 `.pdf` 파일이 다운로드됩니다.
 *
 * 동작 방식:
 * 1. `.print-clean` 클래스가 붙은 DOM 요소(견적서 카드)를 찾습니다.
 * 2. html2canvas가 해당 요소를 이미지로 캡처합니다.
 * 3. jsPDF가 A4 크기 PDF로 변환하여 저장합니다.
 *
 * 에러 수정 이유:
 * html2pdf.js는 UMD 번들 모듈이라 동적 import 시 .default가 undefined일 수 있습니다.
 * module.default ?? module 패턴으로 두 경우를 모두 처리합니다.
 */

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PdfDownloadButtonProps } from "@/types/invoice";

export function PdfDownloadButton({ title }: PdfDownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      // UMD 모듈 안전 import: .default가 있으면 사용, 없으면 모듈 자체 사용
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const html2pdfModule: any = await import("html2pdf.js");
      const html2pdf = html2pdfModule.default ?? html2pdfModule;

      // 견적서 카드 요소 찾기
      const element = document.querySelector(".print-clean");
      if (!element) {
        console.error("견적서 요소를 찾을 수 없습니다.");
        return;
      }

      // PDF 생성 설정 및 저장
      await html2pdf()
        .set({
          margin: [10, 10, 10, 10],          // 상우하좌 여백 (mm)
          filename: `${title}.pdf`,           // 저장될 파일명
          html2canvas: {
            scale: 2,                         // 2배 해상도로 선명하게 캡처
            useCORS: true,                    // 외부 이미지 허용
            logging: false,
            // TailwindCSS v4 / shadcn/ui는 oklch() 색상 함수를 사용하는데,
            // html2canvas 1.4.x는 oklch()를 파싱하지 못해 에러 발생.
            // onclone 콜백으로 캡처 직전 클론된 문서에만 CSS 변수를 hex로 덮어씀
            // (실제 브라우저 화면에는 영향 없음)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onclone: (_clonedDoc: any) => {
              const style = _clonedDoc.createElement("style");
              style.textContent = `
                :root {
                  --background: #ffffff !important;
                  --foreground: #171717 !important;
                  --card: #ffffff !important;
                  --card-foreground: #171717 !important;
                  --muted: #f5f5f5 !important;
                  --muted-foreground: #737373 !important;
                  --border: #e5e5e5 !important;
                  --input: #e5e5e5 !important;
                  --ring: #a3a3a3 !important;
                  --primary: #262626 !important;
                  --primary-foreground: #fafafa !important;
                  --secondary: #f5f5f5 !important;
                  --secondary-foreground: #262626 !important;
                  --accent: #f5f5f5 !important;
                  --accent-foreground: #262626 !important;
                  --destructive: #ef4444 !important;
                  --color-gray-50: #f9fafb !important;
                  --color-gray-100: #f3f4f6 !important;
                  --color-gray-200: #e5e7eb !important;
                  --color-gray-300: #d1d5db !important;
                  --color-gray-400: #9ca3af !important;
                  --color-gray-500: #6b7280 !important;
                  --color-gray-600: #4b5563 !important;
                  --color-gray-700: #374151 !important;
                  --color-gray-800: #1f2937 !important;
                  --color-gray-900: #111827 !important;
                  --color-white: #ffffff !important;
                  --color-black: #000000 !important;
                  --color-emerald-600: #059669 !important;
                  --color-blue-600: #2563eb !important;
                }
              `;
              _clonedDoc.head.appendChild(style);
            },
          },
          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait",          // 세로 방향
          },
        })
        .from(element)
        .save();
    } catch (error) {
      console.error("PDF 생성 중 오류 발생:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleDownload}
      disabled={isLoading}
      variant="outline"
      size="sm"
      className="gap-2 border-gray-300 text-gray-700 hover:bg-gray-50"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {isLoading ? "생성 중..." : "PDF 다운로드"}
    </Button>
  );
}
