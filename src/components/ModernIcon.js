import React from 'react';

// Department Vector Icons
export function DeptIcon({ name, className = "w-4 h-4" }) {
  const n = (name || '').toLowerCase();

  // ทั้งหมด -> layout-grid
  if (n.includes('ทั้งหมด') || n === 'all') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="7" height="7" x="3" y="3" rx="1.5" />
        <rect width="7" height="7" x="14" y="3" rx="1.5" />
        <rect width="7" height="7" x="14" y="14" rx="1.5" />
        <rect width="7" height="7" x="3" y="14" rx="1.5" />
      </svg>
    );
  }

  // ฝ่ายบริหารทรัพยากร -> briefcase
  if (n.includes('ทรัพยากร')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="14" x="2" y="7" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    );
  }

  // ฝ่ายวิชาการ -> book-marked
  if (n.includes('วิชาการ')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
        <path d="M10 2v8l3-2.5 3 2.5V2" />
      </svg>
    );
  }

  // ฝ่ายยุทธศาสตร์และแผนงาน -> trending-up
  if (n.includes('แผน') || n.includes('ยุทธศาสตร์')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    );
  }

  // ฝ่ายพัฒนากิจการนักเรียนนักศึกษา -> users-round
  if (n.includes('กิจการ') || n.includes('นักเรียน') || n.includes('นักศึกษา')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 21a8 8 0 0 0-12 0" />
        <circle cx="12" cy="11" r="4" />
        <path d="M19.5 16.5a6 6 0 0 0-3-4.5" />
        <circle cx="17" cy="7" r="3" />
        <path d="M4.5 16.5a6 6 0 0 1 3-4.5" />
        <circle cx="7" cy="7" r="3" />
      </svg>
    );
  }

  // Default fallback -> building-2
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  );
}

// Complete Lucide-style Modern SVG Icons for All 19 Systems across 4 Departments
export default function ModernIcon({ name, icon, className = "w-7 h-7" }) {
  const n = (name || '').toLowerCase();
  const ic = icon || '';

  /* ========================================================
     หมวดที่ 1: ฝ่ายบริหารทรัพยากร (8 ระบบ)
     ======================================================== */

  // 1. ระบบรับสมัครนักศึกษาปกติ -> user-plus
  if (n.includes('รับสมัคร') || n.includes('สมัครนักศึกษา') || n.includes('admission')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="19" y1="8" x2="19" y2="14" />
        <line x1="22" y1="11" x2="16" y2="11" />
      </svg>
    );
  }

  // 2. ระบบขออนุญาตใช้รถ -> car
  if (n.includes('ขออนุญาตใช้รถ') || n.includes('ใช้รถ') || n.includes('ทะเบียนรถ') || n.includes('ยานพาหนะ') || n.includes('รถยนต์')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <path d="M9 17h6" />
        <circle cx="17" cy="17" r="2" />
      </svg>
    );
  }

  // 3. การเข้าร่วมกิจกรรมกลุ่ม -> users
  if (n.includes('กิจกรรมกลุ่ม') || n.includes('กิจกรรม') || n.includes('กลุ่ม')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }

  // 4. ระบบบริหารสถานศึกษา ศธ.02 ออนไลน์ -> graduation-cap
  if (n.includes('ศธ.02') || n.includes('ศธ') || n.includes('ทะเบียนนักศึกษา') || n.includes('สำเร็จการศึกษา')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    );
  }

  // 5. ระบบจัดการแจ้งเตือนงาน -> bell-ring
  if (n.includes('แจ้งเตือน') || n.includes('เตือนงาน') || n.includes('notification')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        <path d="M4 2C2.8 3.7 2 5.7 2 8" />
        <path d="M22 8c0-2.3-.8-4.3-2-6" />
      </svg>
    );
  }

  // 6. ระบบแจ้งซ่อม -> wrench
  if (n.includes('ซ่อม') || n.includes('บำรุง') || n.includes('maintenance') || ic.includes('🔧') || ic.includes('🛠')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }

  // 7. ระบบบริหารจัดการการลา -> calendar-off / calendar-minus
  if (n.includes('การลา') || n.includes('ระบบลา') || n.includes('วันลา') || n.includes('leave')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
        <line x1="10" x2="14" y1="15" y2="15" />
      </svg>
    );
  }

  // 8. ระบบประเมินบุคลากร -> medal
  if (n.includes('ประเมินบุคลากร') || n.includes('ประเมิน') || n.includes('บุคลากร') || ic.includes('🎖') || ic.includes('🏅') || ic.includes('🏆')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" />
        <path d="M11 12 5.12 2.2" />
        <path d="m13 12 5.88-9.8" />
        <circle cx="12" cy="17" r="5" />
        <path d="m12 15 1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z" />
      </svg>
    );
  }

  /* ========================================================
     หมวดที่ 2: ฝ่ายวิชาการ (7 ระบบ)
     ======================================================== */

  // 9. ระบบส่งรายชื่อผู้เรียนได้รับผลการเรียน "ขร." -> user-x / clock-alert
  if (n.includes('ขร') || n.includes('ข.ร') || n.includes('ไม่ครบ 80') || n.includes('ขาดเรียน')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="17" y1="8" x2="22" y2="13" />
        <line x1="22" y1="8" x2="17" y2="13" />
      </svg>
    );
  }

  // 10. ระบบประมวลผลคะแนน -> trophy (ถ้วยรางวัลการประกวด/แข่งขัน/คะแนน)
  if (n.includes('ประมวลผลคะแนน') || n.includes('ผลคะแนน') || n.includes('คะแนน') || n.includes('ประกวด') || n.includes('แข่งขัน')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21 1.18.54 2.03 2.03 2.03 3.79" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    );
  }

  // 11. ระบบนิเทศการจัดการเรียนการสอน -> clipboard-check (แฟ้มตรวจประเมิน/แผนการสอน)
  if (n.includes('นิเทศ') || n.includes('การจัดการเรียนการสอน') || n.includes('แผนการสอน')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="m9 14 2 2 4-4" />
      </svg>
    );
  }

  // 12. ระบบห้องสมุด -> book-open (หนังสือเปิดอ่าน/วิทยบริการ)
  if (n.includes('ห้องสมุด') || n.includes('สมุด') || n.includes('library') || n.includes('หนังสือ')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    );
  }

  // 13. ระบบรายงานการใช้สื่อการเรียนการสอน -> monitor-play (จอสื่อมัลติมีเดีย/การสอน)
  if (n.includes('สื่อ') || n.includes('การใช้สื่อ') || n.includes('สื่อการเรียน') || n.includes('สื่อการสอน')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="14" x="2" y="3" rx="2" />
        <polygon points="10 7 15 10 10 13 10 7" fill="currentColor" fillOpacity="0.2" />
        <polygon points="10 7 15 10 10 13 10 7" />
        <line x1="12" x2="12" y1="17" y2="21" />
        <line x1="8" x2="16" y1="21" y2="21" />
      </svg>
    );
  }

  // 14. ระบบบริหารจัดการหลักสูตรระยะสั้น -> scroll-text / badge-check (ใบประกาศวิชาชีพ/ทักษะ)
  if (n.includes('ระยะสั้น') || n.includes('หลักสูตรระยะสั้น') || n.includes('short course')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4" />
        <path d="M19 17V5a2 2 0 0 0-2-2H4" />
        <path d="M15 8h-5" />
        <path d="M15 12h-5" />
      </svg>
    );
  }

  // 15. ระบบจองห้องประชุม -> calendar-clock (ปฏิทินนัดหมาย/ห้องประชุม)
  if (n.includes('ห้องประชุม') || n.includes('จองห้อง') || n.includes('ประชุม') || ic.includes('🎞') || ic.includes('🎬')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
        <circle cx="16" cy="16" r="6" />
        <polyline points="16 14 16 16 18 17" />
      </svg>
    );
  }

  /* ========================================================
     หมวดที่ 3: ฝ่ายยุทธศาสตร์และแผนงาน (3 ระบบ)
     ======================================================== */

  // 16. NPC PhotoSync -> images / camera (คลังภาพดิจิทัลโครงการ)
  if (n.includes('photosync') || n.includes('photo') || n.includes('คลังภาพ') || n.includes('ภาพถ่าย')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
    );
  }

  // 17. NPC SMART FLOW -> sparkles / workflow (ระบบ AI โครงการและพัสดุอัจฉริยะ)
  if (n.includes('smart flow') || n.includes('smartflow') || n.includes('smart') || n.includes('flow') || n.includes('ai')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        <path d="M5 3v4" />
        <path d="M19 17v4" />
        <path d="M3 5h4" />
        <path d="M17 19h4" />
      </svg>
    );
  }

  // 18. RMS -> layers / shield-check (ระบบสารสนเทศหลัก/ฐานข้อมูลกลาง)
  if (n.includes('rms') || n.includes('ฐานข้อมูลกลาง') || n.includes('สารสนเทศหลัก')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    );
  }

  /* ========================================================
     หมวดที่ 4: ฝ่ายพัฒนากิจการนักเรียนนักศึกษา (1 ระบบ)
     ======================================================== */

  // 19. ระบบบริหาร FixIT Center -> hammer / toolbox (กล่องเครื่องมือช่างบริการชุมชน)
  if (n.includes('fixit') || n.includes('fix-it') || n.includes('fix it') || n.includes('ศูนย์ซ่อมสร้าง')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9" />
        <path d="M17.64 15 22 10.64" />
        <path d="m20.91 3.26-6.4 6.4" />
        <path d="m13.82 4.35 1.41-1.41a2 2 0 0 1 2.83 0l3 3a2 2 0 0 1 0 2.83l-1.41 1.41" />
      </svg>
    );
  }

  /* ========================================================
     Fallback Helpers (กรณีมีระบบอื่นๆ เพิ่มเติมในอนาคต)
     ======================================================== */

  // Inventory / พัสดุ
  if (n.includes('พัสดุ') || n.includes('เบิกจ่าย') || ic.includes('📦')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    );
  }

  // แผน / งบประมาณ
  if (n.includes('แผน') || n.includes('งบประมาณ') || ic.includes('📊') || ic.includes('📈')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
        <line x1="2" y1="20" x2="22" y2="20" />
      </svg>
    );
  }

  // ประกันคุณภาพ
  if (n.includes('ประกันคุณภาพ') || n.includes('qa') || ic.includes('📑')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <path d="m9 15 2 2 4-4" />
      </svg>
    );
  }

  // พยาบาล
  if (n.includes('พยาบาล') || n.includes('ประกันอุบัติเหตุ') || ic.includes('👩‍⚕️')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    );
  }

  // ปกครอง
  if (n.includes('ปกครอง') || ic.includes('🛡️')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }

  // เอกสาร
  if (n.includes('เอกสาร') || n.includes('จัดเก็บ') || n.includes('โครงการ') || ic.includes('📁')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    );
  }

  // Default clean App / Link icon
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  );
}
