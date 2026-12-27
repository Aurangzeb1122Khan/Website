"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  totalPages: number;
  basePath: string;
};

export default function BlogPagination({ totalPages, basePath }: Props) {
  const pathname = usePathname();

  function getPageUrl(page: number): string {
    if (page === 1) return basePath;
    return `${basePath}?page=${page}`;
  }

  function isActive(page: number): boolean {
    if (page === 1) return pathname === basePath;
    return pathname === `${basePath}?page=${page}`;
  }

  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Blog pagination" className="mt-8 flex items-center justify-center gap-2">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <Link
          key={page}
          href={getPageUrl(page)}
          aria-current={isActive(page) ? "page" : undefined}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            isActive(page)
              ? "bg-emerald-500 text-neutral-950"
              : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
          }`}
        >
          {page}
        </Link>
      ))}
    </nav>
  );
}