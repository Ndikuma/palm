import type { ReactNode } from 'react';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-3">
      <div className="min-w-0">
        <h2 className="text-[30px] font-bold leading-[1.1] tracking-tight text-stone-900">{title}</h2>
        {subtitle && <p className="mt-1.5 text-[14px] leading-relaxed text-stone-500">{subtitle}</p>}
      </div>
      {action && <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">{action}</div>}
    </div>
  );
}
