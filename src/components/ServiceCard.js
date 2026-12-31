'use client';

import React, { useState } from 'react';
import Swal from 'sweetalert2';
import ModernIcon from './ModernIcon';
import { useSiteTheme } from './ThemeProvider';

export default function ServiceCard({ 
  service, 
  department, 
  onUpdateService,
  isFavorite = false,
  onToggleFavorite,
  showDeptBadge = true
}) {
  const { isNewYear } = useSiteTheme();
  const [viewsCount, setViewsCount] = useState(service?.views ?? 0);

  // Department accent styling
  const getDeptTag = (deptName) => {
    const name = (deptName || '').toLowerCase();
    if (name.includes('ทรัพยากร')) {
      return {
        tagBg: 'bg-amber-50 text-amber-800 border-amber-200/90',
        iconBg: 'bg-amber-500/10 text-amber-700 border-amber-200/70',
        hoverBorder: 'hover:border-amber-400 focus-within:border-amber-400',
        glow: 'hover:shadow-amber-500/10',
        shortName: 'บริหารทรัพยากร',
      };
    }
    if (name.includes('แผน') || name.includes('ยุทธศาสตร์')) {
      return {
        tagBg: 'bg-teal-50 text-teal-800 border-teal-200/90',
        iconBg: 'bg-teal-500/10 text-teal-700 border-teal-200/70',
        hoverBorder: 'hover:border-teal-400 focus-within:border-teal-400',
        glow: 'hover:shadow-teal-500/10',
        shortName: 'ยุทธศาสตร์และแผนงาน',
      };
    }
    if (name.includes('กิจการ') || name.includes('นักเรียน')) {
      return {
        tagBg: 'bg-blue-50 text-blue-800 border-blue-200/90',
        iconBg: 'bg-blue-500/10 text-blue-700 border-blue-200/70',
        hoverBorder: 'hover:border-blue-400 focus-within:border-blue-400',
        glow: 'hover:shadow-blue-500/10',
        shortName: 'พัฒนากิจการฯ',
      };
    }
    if (name.includes('วิชาการ')) {
      return {
        tagBg: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
        iconBg: 'bg-emerald-500/10 text-emerald-700 border-emerald-200/70',
        hoverBorder: 'hover:border-emerald-400 focus-within:border-emerald-400',
        glow: 'hover:shadow-emerald-500/10',
        shortName: 'วิชาการ',
      };
    }
    return {
      tagBg: 'bg-slate-50 text-slate-700 border-slate-200',
      iconBg: 'bg-slate-100 text-slate-700 border-slate-200',
      hoverBorder: 'hover:border-blue-400 focus-within:border-blue-400',
      glow: 'hover:shadow-blue-500/10',
      shortName: 'ทั่วไป',
    };
  };
  
  const deptStyle = getDeptTag(department?.name);
  const isDev = Boolean(service?.is_dev);

  // Smart periodic badge check (e.g. for registration, grade submission, short course, assessment)
  const getPeriodBadge = (serviceName) => {
    const sn = (serviceName || '').toLowerCase();
    if (sn.includes('รับสมัคร')) {
      return { text: 'เปิดรับสมัคร', color: 'bg-emerald-500 text-white' };
    }
    if (sn.includes('ขร') || sn.includes('คะแนน') || sn.includes('ประเมิน')) {
      return { text: 'รอบประเมิน', color: 'bg-blue-500 text-white' };
    }
    if (sn.includes('ระยะสั้น')) {
      return { text: 'เปิดรับรุ่นใหม่', color: 'bg-indigo-500 text-white' };
    }
    return null;
  };

  const periodBadge = !isDev ? getPeriodBadge(service?.name) : null;

  // Open Service in new tab
  const handleOpenService = async (e) => {
    if (e) e.stopPropagation();
    if (isDev) return;

    const targetUrl = service?.url && service.url !== '#' ? service.url : '#';
    if (targetUrl !== '#') {
      window.open(targetUrl, '_blank');
    }

    try {
      const res = await fetch(`/api/services/${service?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'increment_view' }),
      });
      if (res.ok) {
        const data = await res.json();
        setViewsCount(data.views);
        if (targetUrl === '#') {
          Swal.fire({
            icon: 'info',
            title: 'เปิดระบบงาน',
            text: `กำลังเชื่อมต่อไปยัง ${service?.name} (เพิ่มสถิติเข้าชมเรียบร้อย)`,
            confirmButtonColor: '#3b82f6',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      }
    } catch (err) {
      console.error('Error incrementing view:', err);
    }
  };

  // Smart Feedback Modal with auto-filled system title and quick issue presets
  const handleReviewClick = async (e) => {
    if (e) e.stopPropagation();

    const { value: formValues } = await Swal.fire({
      title: 'แจ้งปัญหา / ข้อเสนอแนะ',
      html: `
        <div class="mt-3 text-left">
          <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl mb-4">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">ระบบที่เกี่ยวข้อง</span>
            <span class="text-sm font-bold text-slate-800">${service?.name || 'ระบบงาน'}</span>
          </div>

          <label class="block text-xs font-bold text-slate-700 mb-1.5">เลือกปัญหาที่พบเบื้องต้น (คลิกเพื่อเลือกด่วน)</label>
          <div class="grid grid-cols-2 gap-1.5 mb-3 text-xs" id="swal-quick-issues">
            <button type="button" class="quick-tag py-1.5 px-2 bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 rounded-lg text-left transition-all" onclick="document.getElementById('swal-comment').value='ลิงก์เข้าสู่ระบบไม่ได้ / หน้าเว็บไม่ตอบสนอง';">
              🔗 ลิงก์เข้าใช้งานไม่ได้
            </button>
            <button type="button" class="quick-tag py-1.5 px-2 bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 rounded-lg text-left transition-all" onclick="document.getElementById('swal-comment').value='พบข้อผิดพลาดขณะบันทึกข้อมูล (Error)';">
              ⚠️ พบข้อผิดพลาดของระบบ
            </button>
            <button type="button" class="quick-tag py-1.5 px-2 bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 rounded-lg text-left transition-all" onclick="document.getElementById('swal-comment').value='ข้อมูลในระบบยังไม่อัปเดตเป็นปัจจุบัน';">
              🔄 ข้อมูลไม่อัปเดต
            </button>
            <button type="button" class="quick-tag py-1.5 px-2 bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700 rounded-lg text-left transition-all" onclick="document.getElementById('swal-comment').value='ข้อเสนอแนะเพื่อพัฒนาฟังก์ชันเพิ่มเติม';">
              💡 ข้อเสนอแนะทั่วไป
            </button>
          </div>

          <label class="block text-xs font-bold text-slate-700 mb-1">ความพึงพอใจการใช้งาน</label>
          <select id="swal-rating" class="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:border-blue-500 font-medium mb-3">
            <option value="5">⭐⭐⭐⭐⭐ ดีเยี่ยม (5 ดาว)</option>
            <option value="4">⭐⭐⭐⭐ ดีมาก (4 ดาว)</option>
            <option value="3">⭐⭐⭐ ปานกลาง (3 ดาว)</option>
            <option value="2">⭐⭐ พอใช้ (2 ดาว)</option>
            <option value="1">⭐ ปรับปรุง (1 ดาว)</option>
          </select>

          <label class="block text-xs font-bold text-slate-700 mb-1">รายละเอียดปัญหาหรือข้อเสนอแนะ</label>
          <textarea id="swal-comment" rows="3" class="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:border-blue-500 font-medium" placeholder="ระบุรายละเอียดเพิ่มเติมเพื่อแจ้งทีมผู้ดูแลระบบ..."></textarea>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'ส่งข้อเสนอแนะ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#2563eb',
      preConfirm: () => {
        const ratingEl = document.getElementById('swal-rating');
        const commentEl = document.getElementById('swal-comment');
        return {
          rating: ratingEl ? parseInt(ratingEl.value, 10) : 5,
          comment: commentEl ? commentEl.value.trim() : '',
        };
      },
    });

    if (formValues) {
      try {
        const res = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: service.id,
            rating: formValues.rating,
            comment: formValues.comment,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (onUpdateService && data.updatedService) {
            onUpdateService(service.id, data.updatedService);
          }
          Swal.fire({
            icon: 'success',
            title: 'ขอบคุณสำหรับข้อเสนอแนะ!',
            text: 'ระบบได้บันทึกรายงานปัญหาไปยังผู้ดูแลเรียบร้อยแล้ว',
            confirmButtonColor: '#22c55e',
            timer: 2000,
            showConfirmButton: false,
          });
        } else {
          throw new Error('Server returned failed state');
        }
      } catch (err) {
        console.error('Submit review error:', err);
        Swal.fire({
          icon: 'error',
          title: 'เกิดข้อผิดพลาด',
          text: 'ไม่สามารถบันทึกข้อเสนอแนะได้ในขณะนี้',
          confirmButtonColor: '#ef4444',
        });
      }
    }
  };

  return (
    <div 
      onClick={handleOpenService}
      tabIndex={isDev ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpenService();
        }
      }}
      className={`h-full bg-white border ${
        isNewYear
          ? 'border-amber-200/75 hover:border-amber-400 focus-within:border-amber-400 hover:shadow-amber-500/10 focus:ring-amber-500/40 focus:border-amber-500'
          : `border-slate-200/90 ${deptStyle.hoverBorder} ${deptStyle.glow} focus:ring-blue-500/50 focus:border-blue-500`
      } rounded-2xl shadow-xs hover:shadow-xl hover:-translate-y-1.5 focus:outline-none focus:ring-2 transition-all duration-200 flex flex-col justify-between overflow-hidden relative group cursor-pointer ${
        isDev ? 'opacity-75 grayscale-[30%] bg-slate-50/60 cursor-default hover:translate-y-0 hover:shadow-xs' : ''
      }`}
    >
      {/* Dev/Maintenance Banner with fixed overlay */}
      {isDev && (
        <div className="absolute top-0 left-0 right-0 z-20 bg-amber-500/90 backdrop-blur-xs text-slate-950 text-[10px] sm:text-[11px] font-bold text-center py-1 px-2 flex items-center justify-center gap-1 shadow-2xs">
          <span>🔧</span> อยู่ระหว่างปรับปรุง (เร็วๆ นี้)
        </div>
      )}

      {/* Floating View count pill */}
      <div className={`absolute ${isDev ? 'top-8' : 'top-3.5'} right-3.5 bg-slate-50 border border-slate-200/80 text-slate-500 text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-2xs pointer-events-none group-hover:bg-slate-100 transition-colors z-10`}>
        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span>{viewsCount}</span>
      </div>

      {/* Bookmark / Pin Star Button (Top Left) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onToggleFavorite) onToggleFavorite(service.id, service.name);
        }}
        title={isFavorite ? 'ยกเลิกการปักหมุด' : 'ปักหมุดระบบนี้ไว้ด้านบน'}
        className={`absolute ${isDev ? 'top-8' : 'top-3'} left-3 p-1.5 rounded-full transition-all duration-150 z-10 cursor-pointer ${
          isFavorite
            ? 'text-amber-500 bg-amber-50 hover:bg-amber-100 shadow-2xs ring-1 ring-amber-300'
            : 'text-slate-300 hover:text-amber-400 hover:bg-slate-100 opacity-60 group-hover:opacity-100'
        }`}
      >
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      </button>

      {/* Main content body with guaranteed row alignment */}
      <div className={`p-5 flex-1 flex flex-col ${isDev ? 'pt-10' : 'pt-7'}`}>
        {/* Optional Department Tag or Period Badge */}
        <div className="text-center mb-2.5 min-h-[1.5rem] flex items-center justify-center gap-1.5">
          {showDeptBadge ? (
            <span className={`inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${deptStyle.tagBg}`}>
              {deptStyle.shortName}
            </span>
          ) : null}

          {periodBadge && (
            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full shadow-2xs ${periodBadge.color}`}>
              {periodBadge.text}
            </span>
          )}
        </div>

        {/* Modern Vector Icon container */}
        <div className={`w-14 h-14 rounded-2xl ${deptStyle.iconBg} border flex items-center justify-center mx-auto mb-3 shadow-2xs group-hover:scale-105 transition-transform flex-shrink-0`}>
          <ModernIcon name={service?.name} icon={service?.icon} className="w-7 h-7" />
        </div>

        {/* System Name (Exactly 2 lines reserved for alignment) */}
        <h3
          className={`font-bold text-sm text-slate-900 text-center px-1 line-clamp-2 min-h-[2.6rem] flex items-center justify-center leading-snug transition-colors ${
            isNewYear ? 'group-hover:text-[#9f1239]' : 'group-hover:text-blue-600'
          }`}
        >
          {service?.name || 'ชื่อระบบงาน'}
        </h3>

        {/* Description: Locked to exactly 2 lines with relaxed Thai line-height and ellipsis */}
        <p className="text-xs text-slate-500 text-center px-1 mt-1.5 mb-2 line-clamp-2 leading-relaxed h-[2.6rem] overflow-hidden text-ellipsis flex-1">
          {service?.description || 'เข้าใช้งานระบบงานสารสนเทศของสถานศึกษา'}
        </p>
      </div>

      {/* Clean, balanced action buttons placed at bottom with margin-top: auto */}
      <div className="p-4 pt-0 mt-auto flex items-center gap-2">
        {isDev ? (
          <button
            disabled
            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 text-slate-400 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-not-allowed border border-slate-200"
            title="ระบบนี้อยู่ระหว่างการปรับปรุง"
          >
            <span>🔒</span> ปิดปรับปรุง
          </button>
        ) : (
          <button
            type="button"
            onClick={handleOpenService}
            className={`flex-1 py-2 px-3 rounded-xl text-white text-xs font-bold shadow-xs hover:shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              isNewYear
                ? 'bg-gradient-to-r from-[#9f1239] to-[#b91c1c] hover:from-[#881337] hover:to-[#991b1b] ring-1 ring-amber-400/25'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
            }`}
          >
            <span>เปิดระบบ</span>
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </button>
        )}
        <button
          type="button"
          onClick={handleReviewClick}
          title="แจ้งปัญหาหรือข้อเสนอแนะ"
          className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-700 border border-slate-200 transition-all cursor-pointer shadow-2xs flex-shrink-0"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
