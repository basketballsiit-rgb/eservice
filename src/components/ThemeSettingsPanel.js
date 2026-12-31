'use client';

import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useSiteTheme } from './ThemeProvider';

export default function ThemeSettingsPanel() {
  const { settings, updateServerSettings } = useSiteTheme();
  const [theme, setTheme] = useState(settings?.theme || 'newyear');
  const [greetingBadge, setGreetingBadge] = useState(
    settings?.greetingBadge || 'สวัสดีปีใหม่ 2570 • Happy New Year 2027'
  );
  const [footerGreeting, setFooterGreeting] = useState(
    settings?.footerGreeting || ''
  );
  const [enableEffects, setEnableEffects] = useState(
    settings?.enableEffects ?? true
  );
  const [showQuickSwitcher, setShowQuickSwitcher] = useState(
    settings?.showQuickSwitcher ?? true
  );
  const [saving, setSaving] = useState(false);

  // Sync with fresh settings on mount
  useEffect(() => {
    let active = true;
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        const s = data.settings;
        setTheme(s.theme);
        setGreetingBadge(s.greetingBadge || '');
        setFooterGreeting(s.footerGreeting || '');
        setEnableEffects(Boolean(s.enableEffects));
        setShowQuickSwitcher(Boolean(s.showQuickSwitcher));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const persistSettings = async (payload, successTitle) => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'บันทึกไม่สำเร็จ');
      }

      if (data.settings) {
        updateServerSettings(data.settings);
        setTheme(data.settings.theme);
        setGreetingBadge(data.settings.greetingBadge || '');
        setFooterGreeting(data.settings.footerGreeting || '');
        setEnableEffects(Boolean(data.settings.enableEffects));
        setShowQuickSwitcher(Boolean(data.settings.showQuickSwitcher));
      }

      Swal.fire({
        icon: 'success',
        title: successTitle || 'บันทึกการตั้งค่าธีมเรียบร้อย',
        text:
          data.settings?.theme === 'newyear'
            ? 'หน้าเว็บทั้งหมดเปลี่ยนเป็นธีมบรรยากาศปีใหม่แล้ว'
            : 'หน้าเว็บทั้งหมดกลับสู่ธีมมาตรฐานองค์กรเรียบร้อยแล้ว',
        confirmButtonColor: '#22c55e',
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'ไม่สามารถบันทึกธีมได้',
        text: err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    persistSettings(
      {
        theme,
        greetingBadge,
        footerGreeting,
        enableEffects,
        showQuickSwitcher,
      },
      'บันทึกการตั้งค่าธีมสำเร็จ'
    );
  };

  const handleResetToDefault = async () => {
    const result = await Swal.fire({
      title: 'กลับไปใช้ธีมปกติมาตรฐาน?',
      text: 'ระบบจะเปลี่ยนธีมทั้งเว็บไซต์กลับเป็นโทนสีน้ำเงิน-กรมท่าแบบเดิม และซ่อนปุ่มสลับธีมปีใหม่บนแถบเมนู',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1e3a8a',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ใช่, กลับเป็นธีมปกติ',
      cancelButtonText: 'ยกเลิก',
    });

    if (result.isConfirmed) {
      persistSettings(
        {
          theme: 'default',
          greetingBadge,
          footerGreeting,
          enableEffects,
          showQuickSwitcher: false,
        },
        'กลับสู่ธีมมาตรฐานเรียบร้อย'
      );
    }
  };

  const isLiveNewYear = settings?.theme === 'newyear';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-lg">
            🎨
          </div>
          <div>
            <h2 className="font-bold text-sm sm:text-base text-slate-800">
              ตั้งค่าธีมและบรรยากาศเว็บไซต์ (Site Theme)
            </h2>
            <p className="text-xs text-slate-500">
              เลือกเปลี่ยนเป็นธีมเทศกาลปีใหม่ หรือสลับกลับเป็นธีมปกติมาตรฐานได้ทุกเมื่อ (มีผลกับผู้เข้าชมทุกคน)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              isLiveNewYear
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <span>{isLiveNewYear ? '✨' : '🏛️'}</span>
            <span>
              กำลังใช้งาน: {isLiveNewYear ? 'ธีมเทศกาลปีใหม่' : 'ธีมปกติมาตรฐาน'}
            </span>
          </span>

          {isLiveNewYear && (
            <button
              type="button"
              disabled={saving}
              onClick={handleResetToDefault}
              className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              ↩️ กลับธีมปกติ (หลังปีใหม่)
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Theme Selector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option 1: New Year Theme */}
          <button
            type="button"
            onClick={() => setTheme('newyear')}
            className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
              theme === 'newyear'
                ? 'border-amber-500 bg-amber-50/40 ring-2 ring-amber-400/25 shadow-xs'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            {/* Mini Visual Preview */}
            <div className="h-14 rounded-xl bg-gradient-to-r from-[#0b1024] via-[#1c1434] to-[#341326] p-3 mb-3 relative overflow-hidden flex items-center justify-between border border-amber-400/30">
              <div className="flex items-center gap-2 z-10">
                <span className="w-2 h-2 rounded-full bg-amber-300" />
                <span className="text-[11px] font-bold text-amber-200">
                  ✨ สวัสดีปีใหม่
                </span>
              </div>
              <div className="flex items-center gap-1.5 z-10">
                <span className="w-7 h-5 rounded-md bg-white/10 border border-amber-300/30" />
                <span className="w-7 h-5 rounded-md bg-amber-500/25 border border-amber-300/50" />
                <span className="w-7 h-5 rounded-md bg-[#9f1239] border border-amber-300/30" />
              </div>
              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm text-slate-900">
                🎆 ธีมเทศกาลปีใหม่ (New Year Celebration)
              </span>
              {theme === 'newyear' && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                  เลือกอยู่
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              โทนสีราตรีทอง-แดงทับทิม พร้อมไฟประดับ พลุสีทอง แถบต้อนรับ และคำอวยพรปีใหม่
            </p>
          </button>

          {/* Option 2: Default Classic Theme */}
          <button
            type="button"
            onClick={() => setTheme('default')}
            className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
              theme === 'default'
                ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            {/* Mini Visual Preview */}
            <div className="h-14 rounded-xl bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#1e3a8a] p-3 mb-3 relative overflow-hidden flex items-center justify-between border border-slate-700">
              <div className="flex items-center gap-2 z-10">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-[11px] font-bold text-amber-300">
                  NPC E-SERVICE
                </span>
              </div>
              <div className="flex items-center gap-1.5 z-10">
                <span className="w-7 h-5 rounded-md bg-white/10 border border-white/15" />
                <span className="w-7 h-5 rounded-md bg-amber-500/15 border border-amber-400/35" />
                <span className="w-7 h-5 rounded-md bg-blue-600 border border-blue-400/30" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm text-slate-900">
                🏛️ ธีมปกติมาตรฐานองค์กร (Default Classic)
              </span>
              {theme === 'default' && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                  เลือกอยู่
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              โทนสีน้ำเงิน-กรมท่าแบบดั้งเดิม สะอาด เรียบง่าย เหมาะสำหรับใช้งานปกติหลังเทศกาลปีใหม่
            </p>
          </button>
        </div>

        {/* New Year Customization Options */}
        <div
          className={`rounded-2xl border p-4 space-y-4 transition-colors ${
            theme === 'newyear'
              ? 'bg-amber-50/40 border-amber-200/80'
              : 'bg-slate-50/70 border-slate-200/70'
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ข้อความต้อนรับบนแบนเนอร์ปีใหม่
              </label>
              <input
                type="text"
                value={greetingBadge}
                onChange={(e) => setGreetingBadge(e.target.value)}
                maxLength={120}
                placeholder="เช่น สวัสดีปีใหม่ 2570 • Happy New Year 2027"
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-amber-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                คำอวยพรท้ายเว็บไซต์ (แสดงเฉพาะในธีมปีใหม่)
              </label>
              <input
                type="text"
                value={footerGreeting}
                onChange={(e) => setFooterGreeting(e.target.value)}
                maxLength={300}
                placeholder="คำอวยพรปีใหม่สำหรับบุคลากรและนักศึกษา..."
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-amber-500 font-medium"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={enableEffects}
                onChange={(e) => setEnableEffects(e.target.checked)}
                className="w-4 h-4 accent-amber-600 cursor-pointer"
              />
              <span>เปิดเอฟเฟกต์พลุสีทองและไฟประดับบนแบนเนอร์</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showQuickSwitcher}
                onChange={(e) => setShowQuickSwitcher(e.target.checked)}
                className="w-4 h-4 accent-amber-600 cursor-pointer"
              />
              <span>แสดงปุ่มสลับธีมบนแถบเมนูด้านบนให้ผู้ใช้เลือกเองได้</span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-xs cursor-pointer disabled:opacity-50"
          >
            {saving ? 'กำลังบันทึก...' : '💾 บันทึกการตั้งค่าธีม'}
          </button>
        </div>
      </form>
    </div>
  );
}
