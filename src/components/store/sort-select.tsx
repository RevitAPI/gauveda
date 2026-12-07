"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const options = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <label className="text-earth-600 flex items-center gap-2 text-sm">
      Sort by
      <select
        value={value}
        onChange={(e) => {
          const sp = new URLSearchParams(searchParams);
          if (e.target.value === "featured") sp.delete("sort");
          else sp.set("sort", e.target.value);
          const s = sp.toString();
          router.push(s ? `${pathname}?${s}` : pathname);
        }}
        className="border-earth-800/15 text-earth-900 h-10 rounded-full border bg-white px-4 text-sm font-medium"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
