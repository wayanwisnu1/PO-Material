import React from 'react';

interface PageLoadingProps {
  message?: string;
}

/**
 * Centered loading spinner matching the Dashboard menu loading animation.
 */
export function PageLoading({ message = 'Memuat data...' }: PageLoadingProps) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center">
        <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#C2410C] border-r-transparent"></div>
        <p className="text-[#6B5B4E]">{message}</p>
      </div>
    </div>
  );
}
