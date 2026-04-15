import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints/common";
import type { RelationTitles } from "@/types/invoice";
import { Badge } from "@/components/ui/badge";

type Properties = PageObjectResponse["properties"];

/**
 * 노션 데이터베이스 속성 값을 렌더링하는 헬퍼
 * 속성 타입(rich_text, number, date 등)에 따라 표시 방식이 달라집니다.
 *
 * relation 타입은 연결된 페이지의 제목 배열(titles)을 별도 인자로 받습니다.
 */
function PropertyValue({
  prop,
  relationTitles,
}: {
  prop: Properties[string];
  relationTitles?: string[];
}) {
  switch (prop.type) {
    case "title":
      // title은 헤더에 이미 표시되므로 여기서는 제외
      return null;

    case "rich_text": {
      const text = prop.rich_text.map((t) => t.plain_text).join("");
      if (!text) return null;
      return <span>{text}</span>;
    }

    case "number": {
      if (prop.number === null) return null;
      return <span>{prop.number.toLocaleString("ko-KR")}</span>;
    }

    case "date": {
      if (!prop.date?.start) return null;
      const date = new Date(prop.date.start);
      const formatted = date.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const end = prop.date.end
        ? ` ~ ${new Date(prop.date.end).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}`
        : "";
      return <span>{formatted}{end}</span>;
    }

    case "select": {
      if (!prop.select) return null;
      return <Badge variant="secondary">{prop.select.name}</Badge>;
    }

    case "multi_select": {
      if (!prop.multi_select.length) return null;
      return (
        <span className="flex flex-wrap gap-1">
          {prop.multi_select.map((item) => (
            <Badge key={item.id} variant="secondary">{item.name}</Badge>
          ))}
        </span>
      );
    }

    case "status": {
      if (!prop.status) return null;
      return <Badge variant="outline">{prop.status.name}</Badge>;
    }

    case "checkbox":
      return (
        <span className={prop.checkbox ? "text-emerald-600 font-semibold" : "text-muted-foreground"}>
          {prop.checkbox ? "✓ 예" : "✗ 아니오"}
        </span>
      );

    case "email": {
      if (!prop.email) return null;
      return (
        <a href={`mailto:${prop.email}`} className="text-blue-600 underline underline-offset-2">
          {prop.email}
        </a>
      );
    }

    case "phone_number": {
      if (!prop.phone_number) return null;
      return <span>{prop.phone_number}</span>;
    }

    case "url": {
      if (!prop.url) return null;
      return (
        <a href={prop.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline underline-offset-2 break-all">
          {prop.url}
        </a>
      );
    }

    case "people": {
      if (!prop.people.length) return null;
      const names = prop.people
        .map((p) => ("name" in p ? p.name : null))
        .filter(Boolean)
        .join(", ");
      return names ? <span>{names}</span> : null;
    }

    case "relation": {
      if (!prop.relation.length) return null;
      const count = prop.relation.length;

      // 연결된 페이지 제목이 있으면 항목명을 배지로 표시
      if (relationTitles && relationTitles.length > 0) {
        return (
          <span className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground font-normal">
              총 {count}개 항목
            </span>
            <span className="flex flex-wrap gap-1">
              {relationTitles.map((title, i) => (
                <Badge key={i} variant="outline" className="text-xs font-normal">
                  {title}
                </Badge>
              ))}
            </span>
          </span>
        );
      }

      // 제목을 아직 못 가져온 경우 개수만 표시
      return <span className="text-muted-foreground">{count}개 항목</span>;
    }

    case "rollup": {
      const r = prop.rollup;
      if (r.type === "number") return r.number !== null ? <span>{r.number?.toLocaleString("ko-KR")}</span> : null;
      if (r.type === "array") return r.array.length ? <span>{r.array.length}개</span> : null;
      return null;
    }

    case "formula": {
      const f = prop.formula;
      if (f.type === "string") return f.string ? <span>{f.string}</span> : null;
      if (f.type === "number") return f.number !== null ? <span>{f.number?.toLocaleString("ko-KR")}</span> : null;
      if (f.type === "boolean") return (
        <span className={f.boolean ? "text-emerald-600 font-semibold" : "text-muted-foreground"}>
          {f.boolean ? "✓ 예" : "✗ 아니오"}
        </span>
      );
      return null;
    }

    default:
      return null;
  }
}

interface InvoicePropertyTableProps {
  properties: Properties;
  /** relation 속성의 연결된 페이지 제목 맵 (항목명 표시용) */
  relationTitles?: RelationTitles;
}

/**
 * 노션 데이터베이스의 모든 속성(컬럼 값)을 정식 견적서 스타일 테이블로 렌더링합니다.
 * title 속성은 문서 제목에 이미 표시되므로 제외합니다.
 * 라벨(왼쪽 30%) | 값(오른쪽 70%) 2열 구조에 셀 테두리를 적용합니다.
 */
export function InvoicePropertyTable({ properties, relationTitles }: InvoicePropertyTableProps) {
  // title 속성 제외
  const entries = Object.entries(properties).filter(([, prop]) => prop.type !== "title");

  if (!entries.length) return null;

  return (
    <div className="overflow-hidden">
      <table className="w-full text-sm border-collapse border border-gray-300">
        <tbody>
          {entries.map(([name, prop]) => {
            // relation 타입이면 해당 속성 이름으로 미리 조회된 제목 배열 전달
            const titles = prop.type === "relation" ? (relationTitles?.[name] ?? []) : undefined;
            const valueEl = <PropertyValue prop={prop} relationTitles={titles} />;
            return (
              <tr key={name}>
                {/* 라벨 셀: 회색 배경, 고정 너비 30% */}
                <td className="border border-gray-300 px-4 py-2.5 bg-gray-50 font-medium text-xs uppercase tracking-wide text-gray-600 w-[30%] align-top">
                  {name}
                </td>
                {/* 값 셀: 흰 배경, 나머지 70% */}
                <td className="border border-gray-300 px-4 py-2.5 text-gray-800 text-sm align-top">
                  {valueEl ?? <span className="text-gray-400">—</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
