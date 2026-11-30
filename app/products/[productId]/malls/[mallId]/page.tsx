import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  getDailyBreakdown,
  getProduct,
  resolveCategoryPrefix,
  resolveRange,
} from "@/lib/data-source";
import { getMall } from "@/lib/mall-map";
import { getCategoryPath } from "@/lib/category-map";
import { DailySalesTable } from "@/components/daily/DailySalesTable";
import { formatKRW, formatNumber } from "@/lib/utils";
import type { SiteFilter } from "@/lib/types";

interface ProductMallDailyPageProps {
  params: { productId: string; mallId: string };
  searchParams: {
    site?: string;
    from?: string;
    to?: string;
    cat?: string;
    cat1?: string;
    cat2?: string;
    cat3?: string;
  };
}

export default function ProductMallDailyPage({
  params,
  searchParams,
}: ProductMallDailyPageProps) {
  const productId = decodeURIComponent(params.productId);
  const mallId = params.mallId;
  const product = getProduct(productId);
  const mall = getMall(mallId);
  const siteFilter = (searchParams.site as SiteFilter) ?? "all";
  const range = resolveRange(searchParams.from, searchParams.to);
  const categoryPrefix = resolveCategoryPrefix(searchParams);

  const rows = getDailyBreakdown({
    siteFilter,
    ...range,
    categoryPrefix,
    productId,
    mallId,
  }).filter((r) => r.orders > 0);

  const totalGross = rows.reduce((acc, r) => acc + r.grossAmount, 0);
  const totalQuantity = rows.reduce((acc, r) => acc + r.quantity, 0);
  const totalOrders = rows.reduce((acc, r) => acc + r.orders, 0);
  const lastSold = rows.length ? rows[rows.length - 1].date : null;

  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    if (v) qs.set(k, v);
  }
  const q = qs.toString() ? `?${qs.toString()}` : "";
  const mallName = mall?.name ?? mallId;

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <Link
            href={`/products/${encodeURIComponent(productId)}${q}`}
            className="inline-flex items-center gap-1 hover:text-gray-800"
          >
            <ArrowLeft size={12} /> 상품 상세로
          </Link>
          <Link
            href={`/malls/${mallId}${q}`}
            className="inline-flex items-center gap-1 hover:text-gray-800"
          >
            <ArrowLeft size={12} /> {mallName} 상품별 매출로
          </Link>
        </div>
        <h2 className="text-xl font-semibold">{product?.name ?? productId}</h2>
        <p className="text-sm text-gray-500">
          {range.from} ~ {range.to} 기준 · {mallName} 일자별 판매
        </p>
        {product && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
            <span>{getCategoryPath(product.categoryCode).join(" › ")}</span>
            {product.manufacturer && (
              <span className="text-gray-400">· {product.manufacturer}</span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="card p-4">
          <div className="text-xs font-medium text-gray-500">총 매출</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight">
            {formatKRW(totalGross, { compact: true })}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-gray-500">판매수량 / 주문수</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight">
            {formatNumber(totalQuantity)}
            <span className="ml-1 text-base font-normal text-gray-400">
              / {formatNumber(totalOrders)}
            </span>
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-gray-500">판매일수</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight">
            {formatNumber(rows.length)}일
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-gray-500">마지막 판매일</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
            {lastSold ?? "—"}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="mb-3 text-sm font-semibold">일자별 판매 (판매된 날만)</h3>
        <DailySalesTable rows={rows} dayLinks={false} />
      </div>
    </div>
  );
}
