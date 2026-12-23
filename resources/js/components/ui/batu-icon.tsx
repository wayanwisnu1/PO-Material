import type { SVGProps } from "react";

/**
 * Ikon batu untuk menu "Batu Orders" dan "Products Batu".
 * Mengikuti kontrak ikon lucide (currentColor, stroke 1.75, viewBox 24)
 * agar ukuran, warna, dan state aktif/hover sama dengan ikon menu lain.
 */
export function BatuIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M2 19 4.500 11 10 5l6 2 4 6 2 6-3 2H5z" />
      <path d="M10 5l1 7-6.500-1M11 12l5 3 4-2M16 15l-2 6" />
    </svg>
  );
}

export default BatuIcon;
