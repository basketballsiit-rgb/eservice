'use client';

import React from 'react';
import { useSiteTheme } from './ThemeProvider';

export default function SiteFooter() {
  const { settings, isNewYear } = useSiteTheme();

  return (
    <footer
      className={`py-6 text-center text-xs transition-colors duration-300 ${
        isNewYear
          ? 'bg-[#fffdf9] border-t border-amber-200/80 text-slate-500'
          : 'bg-white border-t border-slate-200/80 text-slate-400'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4">
        {isNewYear && settings?.footerGreeting && (
          <div className="mb-3 pb-3 border-b border-amber-100 max-w-2xl mx-auto">
            <p className="text-xs sm:text-[13px] font-medium text-amber-900/85 leading-relaxed flex items-center justify-center gap-2">
              <span className="text-amber-500" aria-hidden="true">✦</span>
              <span>{settings.footerGreeting}</span>
              <span className="text-amber-500" aria-hidden="true">✦</span>
            </p>
          </div>
        )}
        <p className={`font-medium ${isNewYear ? 'text-slate-700' : 'text-slate-500'}`}>
          วิทยาลัยสารพัดช่างน่าน (Nan Polytechnic College)
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          ศูนย์รวมระบบสารสนเทศเพื่อการบริหารจัดการและการศึกษา
        </p>
      </div>
    </footer>
  );
}
