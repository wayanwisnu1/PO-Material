import type { SVGProps } from "react";

/**
 * Ikon hotmix untuk menu "Hotmix Orders" dan "Products Hotmix".
 * Mengikuti kontrak ikon lucide (currentColor, stroke 1.75, viewBox 24)
 * agar ukuran, warna, dan state aktif/hover sama dengan ikon menu lain.
 */
export function HotmixIcon(props: SVGProps<SVGSVGElement>) {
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
      <path d="M3 20c2-1 4.5-9 9-9s7 8 9 9z" />
      <path d="M8 3c-1.2 1.5 1.200 3 0 4.500M12 2c-1.2 1.5 1.200 3 0 4.500M16 3c-1.2 1.5 1.200 3 0 4.500" />
      <path d="M9 17h.01M12 14.500h.01M14.500 17.500h.01" />
    </svg>
  );
}

export default HotmixIcon;
