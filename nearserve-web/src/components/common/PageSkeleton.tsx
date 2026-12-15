import React from 'react';

export const PageSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-[70vh] bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-9 w-64 rounded-xl bg-slate-200" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-slate-200/80" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-slate-200" />
                  <div className="h-3 w-1/2 rounded bg-slate-200/80" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-5/6 rounded bg-slate-100" />
              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <div className="h-5 w-16 rounded bg-slate-200" />
                <div className="h-8 w-24 rounded-xl bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
