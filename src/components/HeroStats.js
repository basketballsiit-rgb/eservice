'use client';

import React from 'react';
import { useSiteTheme } from './ThemeProvider';

const FLOATING_SPARKS = [
  { left: '8%', bottom: '12%', size: 4, delay: '0s', duration: '6.2s' },
  { left: '22%', bottom: '20%', size: 3, delay: '1.3s', duration: '7.1s' },
  { left: '38%', bottom: '10%', size: 5, delay: '2.5s', duration: '6.8s' },
  { left: '54%', bottom: '16%', size: 3, delay: '0.8s', duration: '5.9s' },
  { left: '68%', bottom: '14%', size: 4, delay: '3.1s', duration: '7.4s' },
  { left: '82%', bottom: '22%', size: 5, delay: '1.9s', duration: '6.5s' },
  { left: '92%', bottom: '12%', size: 3, delay: '4.0s', duration: '7.0s' },
];

const GARLAND_BULBS = [
  { x: 60, y: 12, delay: '0s' },
  { x: 150, y: 26, delay: '0.4s' },
  { x: 245, y: 34, delay: '0.9s' },
  { x: 345, y: 32, delay: '1.4s' },
  { x: 440, y: 22, delay: '0.2s' },
  { x: 540, y: 12, delay: '1.1s' },
  { x: 640, y: 24, delay: '0.6s' },
  { x: 745, y: 32, delay: '1.7s' },
  { x: 850, y: 28, delay: '0.3s' },
  { x: 950, y: 18, delay: '1.2s' },
  { x: 1055, y: 28, delay: '0.7s' },
  { x: 1160, y: 34, delay: '1.5s' },
  { x: 1265, y: 24, delay: '0.5s' },
  { x: 1365, y: 12, delay: '1.0s' },
];

function StarburstSvg({ cx, cy, r, className = '' }) {
  const rays = Array.from({ length: 12 }, (_, idx) => {
    const angle = (idx * 30 * Math.PI) / 180;
    const inner = r * 0.28;
    const outer = idx % 2 === 0 ? r : r * 0.68;
    return {
      x1: cx + Math.cos(angle) * inner,
      y1: cy + Math.sin(angle) * inner,
      x2: cx + Math.cos(angle) * outer,
      y2: cy + Math.sin(angle) * outer,
      dotX: cx + Math.cos(angle) * (outer + 4),
      dotY: cy + Math.sin(angle) * (outer + 4),
      major: idx % 2 === 0,
    };
  });

  return (
    <g className={`ny-firework ${className}`}>
      <circle cx={cx} cy={cy} r={r * 0.14} fill="#fde68a" opacity="0.85" />
      <circle cx={cx} cy={cy} r={r * 0.42} fill="none" stroke="#f5c451" strokeWidth="0.6" strokeDasharray="2 4" opacity="0.5" />
      {rays.map((ray, i) => (
        <g key={i}>
          <line
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            stroke={ray.major ? '#fde68a' : '#f59e0b'}
            strokeWidth={ray.major ? '1.2' : '0.8'}
            strokeLinecap="round"
            opacity={ray.major ? '0.8' : '0.55'}
          />
          {ray.major && (
            <circle cx={ray.dotX} cy={ray.dotY} r="1.4" fill="#fef3c7" opacity="0.9" />
          )}
        </g>
      ))}
    </g>
  );
}

export default function HeroStats({ stats }) {
  const { settings, isNewYear } = useSiteTheme();
  const activeCount = stats?.activeServices ?? 18;
  const devCount = stats?.devServices ?? 1;
  const totalServices = activeCount + devCount;
  const showFestiveEffects = isNewYear && settings?.enableEffects !== false;

  return (
    <div
      className={`text-white py-12 px-6 shadow-md relative overflow-hidden transition-colors duration-300 ${
        isNewYear
          ? 'bg-gradient-to-br from-[#0b1024] via-[#1c1434] to-[#341326] border-b border-amber-400/30'
          : 'bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#1e3a8a] border-b border-slate-800/80'
      }`}
    >
      {/* Decorative subtle background lights */}
      {isNewYear ? (
        <>
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 w-[28rem] h-[28rem] bg-amber-400/12 rounded-full blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/4 -bottom-24 w-96 h-96 bg-rose-500/12 rounded-full blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -left-16 top-8 w-64 h-64 bg-amber-500/8 rounded-full blur-3xl pointer-events-none"
          />

          {/* Tasteful New Year Festive Layer (String lights + Starburst fireworks + Floating golden sparks) */}
          {showFestiveEffects && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
              {/* Top delicate gold garland string lights */}
              <svg
                className="w-full h-14 absolute top-0 inset-x-0 opacity-85"
                viewBox="0 0 1440 56"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,4 Q240,48 540,12 Q780,44 950,18 Q1180,48 1440,6"
                  fill="none"
                  stroke="rgba(253, 230, 138, 0.35)"
                  strokeWidth="1.2"
                />
                {GARLAND_BULBS.map((bulb, idx) => (
                  <g key={idx}>
                    <circle
                      cx={bulb.x}
                      cy={bulb.y}
                      r="6"
                      fill="rgba(251, 191, 36, 0.22)"
                      className="ny-twinkle"
                      style={{ animationDelay: bulb.delay }}
                    />
                    <circle
                      cx={bulb.x}
                      cy={bulb.y}
                      r="2.1"
                      fill={idx % 3 === 0 ? '#fef3c7' : '#fcd34d'}
                    />
                  </g>
                ))}
              </svg>

              {/* Stylized gold starburst fireworks positioned cleanly in upper sky */}
              <svg
                className="w-full h-full absolute inset-0"
                viewBox="0 0 1200 280"
                preserveAspectRatio="xMidYMid slice"
              >
                <StarburstSvg cx={1045} cy={74} r={54} />
                <StarburstSvg cx={620} cy={62} r={34} className="ny-firework-delay-1" />
                <StarburstSvg cx={920} cy={198} r={28} className="ny-firework-delay-2" />
                <StarburstSvg cx={115} cy={64} r={24} className="ny-firework-delay-1" />
              </svg>

              {/* Warm rising golden lantern sparks */}
              {FLOATING_SPARKS.map((spark, idx) => (
                <span
                  key={idx}
                  className="ny-spark absolute rounded-full bg-amber-200/80 shadow-[0_0_8px_rgba(251,191,36,0.75)]"
                  style={{
                    left: spark.left,
                    bottom: spark.bottom,
                    width: `${spark.size}px`,
                    height: `${spark.size}px`,
                    animationDelay: spark.delay,
                    animationDuration: spark.duration,
                  }}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute left-1/3 -bottom-20 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
        </>
      )}

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative z-10">
        {/* Left Area: Headers */}
        <div className="max-w-xl">
          {isNewYear ? (
            <div className="inline-flex items-center gap-2 border border-amber-300/40 bg-amber-400/12 backdrop-blur-md text-amber-200 text-xs font-semibold tracking-wide px-3.5 py-1.5 rounded-full mb-5 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse"></span>
              <span>✨ {settings?.greetingBadge || 'สวัสดีปีใหม่ 2570 • Happy New Year 2027'}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 border border-slate-700/80 bg-slate-800/60 backdrop-blur-md text-amber-300 text-xs font-semibold tracking-wider px-3.5 py-1.5 rounded-full mb-5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>NPC E-SERVICE PORTAL</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            ศูนย์รวม
            <span className={isNewYear ? 'text-amber-300 font-light' : 'text-amber-400 font-light'}>
              ระบบงาน
            </span>
            <br />
            ขององค์กร
          </h1>
          <p
            className={`mt-3.5 text-sm sm:text-base leading-relaxed max-w-lg ${
              isNewYear ? 'text-amber-50/80' : 'text-slate-300/90'
            }`}
          >
            เข้าถึงทุกระบบสำคัญได้จากที่เดียว – จัดกลุ่มตามฝ่ายงาน เปิดใช้งานได้ทันที พร้อมระบบค้นหาที่รวดเร็ว
          </p>
        </div>

        {/* Right Area: Clean Glassmorphism Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
          {/* Stat 1: ระบบทั้งหมดพร้อมใช้ */}
          <div
            className={`backdrop-blur-md rounded-2xl p-4 text-center flex flex-col justify-center items-center shadow-xs transition-colors ${
              isNewYear
                ? 'bg-white/[0.06] border border-amber-200/20 hover:bg-white/[0.11] hover:border-amber-300/35'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {activeCount}
            </div>
            <div
              className={`text-[11px] sm:text-xs mt-1 font-medium ${
                isNewYear ? 'text-amber-100/85' : 'text-slate-300'
              }`}
            >
              ระบบพร้อมใช้
            </div>
            <div className="text-[10px] text-emerald-400 font-medium mt-0.5">
              จากทั้งหมด {totalServices} ระบบ
            </div>
          </div>

          {/* Stat 2: หมวดหมู่ฝ่ายงาน */}
          <div
            className={`backdrop-blur-md rounded-2xl p-4 text-center flex flex-col justify-center items-center shadow-xs transition-colors ${
              isNewYear
                ? 'bg-white/[0.06] border border-amber-200/20 hover:bg-white/[0.11] hover:border-amber-300/35'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats?.departments ?? 4}
            </div>
            <div
              className={`text-[11px] sm:text-xs mt-1 font-medium ${
                isNewYear ? 'text-amber-100/85' : 'text-slate-300'
              }`}
            >
              หมวดหมู่ฝ่ายงาน
            </div>
            <div
              className={`text-[10px] mt-0.5 ${
                isNewYear ? 'text-amber-200/60' : 'text-slate-400'
              }`}
            >
              ครอบคลุมทุกสายงาน
            </div>
          </div>

          {/* Stat 3: สถิติการเข้าชมทั้งหมด */}
          <div
            className={`backdrop-blur-md rounded-2xl p-4 text-center flex flex-col justify-center items-center shadow-xs transition-colors ${
              isNewYear
                ? 'bg-gradient-to-br from-amber-500/20 to-rose-500/15 border border-amber-300/45 hover:from-amber-500/25 hover:to-rose-500/20'
                : 'bg-amber-500/10 border border-amber-400/30 hover:bg-amber-500/15'
            }`}
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-300">
              {stats?.totalViews ? stats.totalViews.toLocaleString() : '3,130'}
            </div>
            <div className="text-[11px] sm:text-xs text-amber-200 mt-1 font-medium">เข้าชมทั้งหมด</div>
            <div className="text-[10px] text-amber-300/80 mt-0.5">ครั้ง</div>
          </div>

          {/* Stat 4: สถานะเซิร์ฟเวอร์ & ปรับปรุง */}
          <div
            className={`backdrop-blur-md rounded-2xl p-4 text-center flex flex-col justify-center items-center shadow-xs transition-colors ${
              isNewYear
                ? 'bg-white/[0.06] border border-amber-200/20 hover:bg-white/[0.11] hover:border-amber-300/35'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold text-lg sm:text-xl">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm animate-pulse"></span>
              <span>Online</span>
            </div>
            <div
              className={`text-[11px] sm:text-xs mt-1 font-medium ${
                isNewYear ? 'text-amber-100/85' : 'text-slate-300'
              }`}
            >
              สถานะระบบ
            </div>
            <div
              className={`text-[10px] mt-0.5 ${
                isNewYear ? 'text-amber-200/60' : 'text-slate-400'
              }`}
            >
              {devCount > 0 ? `(ปรับปรุง ${devCount} ระบบ)` : 'พร้อมให้บริการทุกระบบ'}
            </div>
          </div>
        </div>
      </div>

      {/* Delicate bottom gold shimmer line in New Year mode */}
      {isNewYear && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300/70 to-transparent pointer-events-none"
        />
      )}
    </div>
  );
}
