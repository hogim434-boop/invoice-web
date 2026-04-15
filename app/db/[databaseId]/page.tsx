import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchInvoiceList } from "@/lib/notion";
import type { InvoiceListItem } from "@/types/invoice";

interface Props {
  params: Promise<{ databaseId: string }>;
}

/**
 * 데이터베이스별 견적서 목록 페이지 (/db/[databaseId])
 *
 * 입력된 노션 데이터베이스 ID로 견적서 목록을 가져와 표시합니다.
 * 각 항목 클릭 시 /invoice/[pageId] 로 이동합니다.
 */
export default async function DatabasePage({ params }: Props) {
  const { databaseId } = await params;

  let invoices: InvoiceListItem[] = [];
  let errorMessage: string | null = null;

  try {
    invoices = await fetchInvoiceList(databaseId);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";

    // 존재하지 않는 DB ID이면 404 처리
    if (msg.includes("Could not find") || msg.includes("not_found")) {
      notFound();
    }

    errorMessage = "데이터베이스를 불러오는 데 실패했습니다. ID를 다시 확인해 주세요.";
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-12">
      <div className="w-full max-w-lg mx-auto">
        {/* 상단: 홈으로 돌아가기 + 제목 */}
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2">
            <Link href="/">
              <ChevronLeft className="h-4 w-4 mr-1" />
              다른 데이터베이스 조회
            </Link>
          </Button>
          <h1 className="text-xl font-semibold">견적서 목록</h1>
          <p className="text-xs text-muted-foreground mt-1 font-mono break-all">
            DB: {databaseId}
          </p>
        </div>

        {/* 에러 상태 */}
        {errorMessage && (
          <Card>
            <CardContent className="pt-6 pb-6 text-center">
              <p className="text-sm text-destructive">{errorMessage}</p>
              <Button variant="outline" size="sm" className="mt-4" asChild>
                <Link href="/">다시 입력하기</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* 빈 목록 */}
        {!errorMessage && invoices.length === 0 && (
          <Card>
            <CardContent className="pt-6 pb-6 text-center text-sm text-muted-foreground">
              해당 데이터베이스에 견적서가 없습니다.
            </CardContent>
          </Card>
        )}

        {/* 견적서 목록 */}
        {!errorMessage && invoices.length > 0 && (
          <ul className="space-y-3">
            {invoices.map((invoice) => (
              <li key={invoice.pageId}>
                <Link href={`/invoice/${invoice.pageId}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="pt-4 pb-4 flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* 견적서 제목 */}
                        <p className="font-medium truncate">{invoice.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          {/* 클라이언트 이름 */}
                          {invoice.clientName && (
                            <span>{invoice.clientName}</span>
                          )}
                          {/* 금액 */}
                          {invoice.amount && (
                            <>
                              {invoice.clientName && <span>·</span>}
                              <span>{invoice.amount}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {/* 상태 배지 */}
                        {invoice.status && (
                          <Badge variant="outline">{invoice.status}</Badge>
                        )}
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
