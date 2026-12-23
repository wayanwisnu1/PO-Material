import type { SVGProps } from "react";

/**
 * Ikon balok beton untuk menu "Beton Orders" dan "Products Beton".
 * Mengikuti kontrak ikon lucide (currentColor, stroke 1.75, viewBox 24)
 * agar ukuran, warna, dan state aktif/hover sama dengan ikon menu lain.
 */
export function BetonIcon(props: SVGProps<SVGSVGElement>) {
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
      <path d="M12 3 21 7.5v9L12 21l-9-4.5v-9z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
      <ellipse cx="9.5" cy="7.5" rx="1.6" ry="0.8" />
      <ellipse cx="14.5" cy="7.5" rx="1.6" ry="0.8" />
      <path d="M6 13h.01M8.5 17h.01M15.5 16h.01M18 12.5h.01" />
    </svg>
  );
}

export default BetonIcon;
