'use client';

import React from 'react';
import { DeptIcon } from './ModernIcon';
import { useSiteTheme } from './ThemeProvider';

export default function DepartmentSection({ department, serviceCount }) {
  const { isNewYear } = useSiteTheme();
  // Department color accent definitions
  const getDeptAccent = (dept) => {
    const name = (dept?.name || '').toLowerCase();
    if (name.includes('ทรัพยากร')) {
      return {
        bar: 'bg-amber-500',
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
        iconBg: 'bg-amber-100/80 text-amber-700',
      };
    }
    if (name.includes('วิชาการ')) {
      return {
        bar: 'bg-emerald-600',
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        iconBg: 'bg-emerald-100/80 text-emerald-700',
      };
    }
    if (name.includes('แผน') || name.includes('ยุทธศาสตร์')) {
      return {
        bar: 'bg-teal-500',
        badge: 'bg-teal-50 text-teal-800 border-teal-200',
        iconBg: 'bg-teal-100/80 text-teal-700',
      };
    }
    if (name.includes('กิจการ') || name.includes('นักเรียน') || name.includes('นักศึกษา')) {
      return {
        bar: 'bg-blue-600',
        badge: 'bg-blue-50 text-blue-800 border-blue-200',
        iconBg: 'bg-blue-100/80 text-blue-700',
      };
    }
    return {
      bar: 'bg-indigo-600',
      badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      iconBg: 'bg-indigo-100/80 text-indigo-700',
    };
  };

  const accent = getDeptAccent(department);

  return (
    <div
      className={`w-full flex items-center justify-between gap-4 mt-10 mb-5 pb-3 border-b transition-colors ${
        isNewYear ? 'border-amber-200/80' : 'border-slate-200/80'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Left vertical accent bar */}
        <span className={`w-1.5 h-7 rounded-full ${accent.bar}`}></span>

        {/* Department Modern Vector Icon */}
        <div className={`w-9 h-9 rounded-xl ${accent.iconBg} flex items-center justify-center flex-shrink-0 shadow-2xs`}>
          <DeptIcon name={department?.name} className="w-5 h-5" />
        </div>

        {/* Title */}
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <span>{department?.name || 'ชื่อฝ่ายงาน'}</span>
          </h2>
          {department?.subtitle && (
            <p className="text-xs text-slate-400 font-normal hidden sm:block mt-0.5">
              {department.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Clean Right Side Pill Badge */}
      <div className={`text-xs font-bold px-3 py-1 rounded-full border ${accent.badge} flex-shrink-0 shadow-2xs`}>
        {serviceCount ?? 0} ระบบ
      </div>
    </div>
  );
}
