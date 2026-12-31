'use client';

import React from 'react';
import Link from 'next/link';
import { useSiteTheme } from './ThemeProvider';

export default function SiteHeader() {
  const { settings, isNewYear, setLocalTheme, toggleLocalTheme } = useSiteTheme();
  const showSwitcher = Boolean(settings?.showQuickSwitcher);

  return (
    <nav
      className={`sticky top-0 z-50 text-white shadow-sm backdrop-blur-md transition-colors duration-300 ${
        isNewYear
          ? 'bg-[#100d21]/95 border-b border-amber-400/25'
          : 'bg-[#0f172a] border-b border-slate-800'
      }`}
    >
      {/* Subtle champagne-gold shimmer hairline in New Year theme */}
      {isNewYear && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-300/75 to-transparent pointer-events-none"
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Left Logo & Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-3 group min-w-0">
              <div className="relative flex-shrink-0">
                {isNewYear && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1 rounded-full bg-amber-400/25 blur-xs pointer-events-none"
                  />
                )}
                <img
                  src="/logo.jpg"
                  alt="Nan Polytechnic College Logo"
                  className={`relative w-10 h-10 rounded-full object-cover shadow group-hover:scale-105 transition-transform flex-shrink-0 ${
                    isNewYear
                      ? 'border-2 border-amber-300 ring-2 ring-amber-400/25'
                      : 'border-2 border-amber-400/80'
                  }`}
                />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-base tracking-wide text-slate-100 group-hover:text-amber-300 transition-colors flex items-center gap-1.5 truncate">
                  <span>NPC E-Service</span>
                  {isNewYear && (
                    <span
                      className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-amber-400/15 text-amber-200 border border-amber-300/30 leading-none"
                      title="เทศกาลปีใหม่"
                    >
                      ✨ ปีใหม่
                    </span>
                  )}
                </div>
                <div
                  className={`text-[11px] font-medium truncate ${
                    isNewYear ? 'text-amber-100/70' : 'text-slate-400'
                  }`}
                >
                  วิทยาลัยสารพัดช่างน่าน
                </div>
              </div>
            </Link>
          </div>

          {/* Right menu items */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Quick Theme Switcher (Segmented on desktop, compact pill on mobile) */}
            {showSwitcher && (
              <>
                <div
                  className={`hidden md:inline-flex items-center p-0.5 rounded-xl border text-xs font-medium ${
                    isNewYear
                      ? 'bg-white/[0.06] border-amber-300/25'
                      : 'bg-slate-800/80 border-slate-700/80'
                  }`}
                  role="group"
                  aria-label="เลือกธีมหน้าเว็บ"
                >
                  <button
                    type="button"
                    onClick={() => setLocalTheme('default')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      !isNewYear
                        ? 'bg-slate-700 text-white shadow-2xs font-semibold'
                        : 'text-amber-100/70 hover:text-white'
                    }`}
                    title="สลับเป็นธีมปกติมาตรฐาน"
                  >
                    <span>ปกติ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocalTheme('newyear')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      isNewYear
                        ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 shadow-2xs font-bold'
                        : 'text-slate-300 hover:text-amber-200'
                    }`}
                    title="สลับเป็นธีมบรรยากาศปีใหม่"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2l2.1 6.4L20.5 10l-6.4 2.1L12 18.5l-2.1-6.4L3.5 10l6.4-2.1L12 2z" />
                    </svg>
                    <span>ปีใหม่</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleLocalTheme}
                  className={`md:hidden px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                    isNewYear
                      ? 'bg-amber-400/15 text-amber-200 border-amber-300/35 hover:bg-amber-400/25'
                      : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:text-amber-300'
                  }`}
                  title={isNewYear ? 'สลับกลับเป็นธีมปกติ' : 'สลับเป็นธีมปีใหม่'}
                >
                  <span>{isNewYear ? '✨ ปีใหม่' : 'ธีมปกติ'}</span>
                </button>
              </>
            )}

            <Link
              href="/"
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isNewYear
                  ? 'text-amber-100/85 hover:text-white hover:bg-white/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              หน้าหลัก
            </Link>

            <Link
              href="/backend"
              className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 shadow-2xs group ${
                isNewYear
                  ? 'text-amber-50 hover:text-white bg-white/[0.08] hover:bg-white/[0.15] border border-amber-300/30'
                  : 'text-slate-200 hover:text-white bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80'
              }`}
            >
              <svg
                className={`w-3.5 h-3.5 transition-colors ${
                  isNewYear
                    ? 'text-amber-300 group-hover:text-amber-200'
                    : 'text-slate-400 group-hover:text-amber-400'
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>เข้าสู่ระบบ</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
