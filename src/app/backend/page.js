'use client';

import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import ThemeSettingsPanel from '@/components/ThemeSettingsPanel';

export default function BackendAdminPage() {
  const router = useRouter();
  const [departments, setDepartments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);

  // Global Portal Open/Close State
  const [portalClosed, setPortalClosed] = useState(false);
  const [portalMessage, setPortalMessage] = useState('ระบบปิดให้บริการชั่วคราว ขออภัยในความไม่สะดวก');
  const [togglingPortal, setTogglingPortal] = useState(false);

  // Reviews Modal State
  const [selectedReviewService, setSelectedReviewService] = useState(null);
  const [reviewsList, setReviewsList] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Form State for Create/Edit
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    department_id: '',
    name: '',
    description: '',
    url: '',
    icon: '🔗',
    is_dev: false,
  });

  // Fetch admin data
  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setDbError(false);
      const [res, settingsRes] = await Promise.all([
        fetch('/api/services'),
        fetch('/api/settings'),
      ]);
      if (res.ok) {
        const data = await res.json();
        if (data.dbError) {
          setDbError(true);
        } else {
          setDepartments(data.departments || []);
          setServices(data.services || []);
          // Set default department id if available
          if (data.departments?.length > 0) {
            setFormData((prev) => ({ ...prev, department_id: data.departments[0].id }));
          }
        }
      }
      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        setPortalClosed(Boolean(sData.portalClosed));
        if (sData.message) setPortalMessage(sData.message);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
      setDbError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Handle Form Change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Start Editing a service
  const handleEdit = (service) => {
    setEditId(service.id);
    setFormData({
      department_id: service.department_id,
      name: service.name,
      description: service.description,
      url: service.url,
      icon: service.icon,
      is_dev: Boolean(service.is_dev),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancel Edit
  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({
      department_id: departments?.length > 0 ? departments[0].id : '',
      name: '',
      description: '',
      url: '',
      icon: '🔗',
      is_dev: false,
    });
  };

  // Open Reviews Modal
  const handleOpenReviews = async (service) => {
    setSelectedReviewService(service);
    setReviewsLoading(true);
    try {
      const res = await fetch(`/api/reviews?service_id=${service.id}`);
      if (res.ok) {
        const data = await res.json();
        setReviewsList(data.reviews || []);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setReviewsLoading(false);
    }
  };

  // Delete Individual Review
  const handleDeleteReview = async (reviewId) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบข้อเสนอแนะ?',
      text: 'คุณต้องการลบข้อเสนอแนะนี้ออกจากระบบใช่หรือไม่?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ใช่, ลบทันที',
      cancelButtonText: 'ยกเลิก',
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`/api/reviews?id=${reviewId}`, { method: 'DELETE' });
        if (res.ok) {
          setReviewsList((prev) => prev.filter((r) => r.id !== reviewId));
          await fetchAdminData();
          Swal.fire({
            icon: 'success',
            title: 'ลบข้อเสนอแนะเรียบร้อย',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      } catch (err) {
        console.error('Error deleting review:', err);
      }
    }
  };

  // Logout Logic
  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/backend/login');
        router.refresh();
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Submit Save (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.url) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกชื่อระบบงานและ URL เชื่อมต่อ',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }

    const method = editId ? 'PUT' : 'POST';
    const endpoint = editId ? `/api/services/${editId}` : '/api/services';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          department_id: parseInt(formData.department_id, 10),
        }),
      });

      if (res.ok) {
        await fetchAdminData();
        Swal.fire({
          icon: 'success',
          title: editId ? 'อัปเดตข้อมูลสำเร็จ' : 'เพิ่มระบบงานใหม่สำเร็จ',
          confirmButtonColor: '#22c55e',
          timer: 1500,
          showConfirmButton: false,
        });
        handleCancelEdit();
      } else {
        throw new Error('Save failed');
      }
    } catch (err) {
      console.error('Save error:', err);
      Swal.fire({
        icon: 'error',
        title: 'บันทึกข้อมูลไม่สำเร็จ',
        text: 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์',
      });
    }
  };

  // Delete a service with SweetAlert2 confirmation
  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบระบบงาน?',
      text: `คุณต้องการลบ "${name}" ออกจากระบบใช่หรือไม่? ข้อมูลนี้จะถูกลบอย่างถาวร`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ใช่, ลบทันที',
      cancelButtonText: 'ยกเลิก',
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
        if (res.ok) {
          setServices((prev) => prev.filter((s) => s.id !== id));
          Swal.fire({
            icon: 'success',
            title: 'ลบข้อมูลเรียบร้อย',
            confirmButtonColor: '#22c55e',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      } catch (err) {
        console.error('Delete error:', err);
      }
    }
  };

  // Toggle Global Portal Access (Open / Close Homepage)
  const handleTogglePortal = async () => {
    const nextClosed = !portalClosed;

    if (nextClosed) {
      const { value: customMsg, isConfirmed } = await Swal.fire({
        title: 'ยืนยันการปิดหน้าแรกทั้งหมด?',
        html: `
          <div class="text-left mt-2">
            <p class="text-xs text-slate-600 mb-3">
              เมื่อปิดใช้งาน ผู้ใช้ทั่วไปจะไม่สามารถมองเห็นหรือเข้าถึงระบบงานใดๆ จากหน้าแรกได้ (ส่วนหน้าจัดการหลังบ้าน <code>/backend</code> ยังคงเข้าใช้งานได้ตามปกติ)
            </p>
            <label class="block text-xs font-bold text-slate-700 mb-1">ข้อความแจ้งเตือนบนหน้าแรก</label>
            <textarea id="swal-portal-msg" rows="3" class="w-full p-2.5 border border-slate-300 rounded-lg text-xs outline-none focus:border-rose-500">${portalMessage}</textarea>
          </div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: '🔒 ยืนยันปิดหน้าแรก',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#e11d48',
        preConfirm: () => {
          const el = document.getElementById('swal-portal-msg');
          return el ? el.value.trim() : portalMessage;
        },
      });

      if (!isConfirmed) return;
      await savePortalStatus(true, customMsg || portalMessage);
    } else {
      const result = await Swal.fire({
        title: 'เปิดให้บริการหน้าแรกอีกครั้ง?',
        text: 'ผู้ใช้ทั่วไปจะสามารถมองเห็นและเข้าถึงระบบงานทั้งหมดบนหน้าแรกได้ตามปกติ',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: '🔓 เปิดใช้งานหน้าแรก',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#10b981',
      });

      if (!result.isConfirmed) return;
      await savePortalStatus(false, portalMessage);
    }
  };

  const savePortalStatus = async (closed, message) => {
    setTogglingPortal(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portalClosed: closed, message }),
      });
      if (res.ok) {
        const data = await res.json();
        setPortalClosed(Boolean(data.portalClosed));
        setPortalMessage(data.message);
        Swal.fire({
          icon: 'success',
          title: closed ? 'ปิดหน้าแรกเรียบร้อยแล้ว' : 'เปิดใช้งานหน้าแรกเรียบร้อยแล้ว',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        throw new Error('Failed to update portal status');
      }
    } catch (err) {
      console.error('Toggle portal error:', err);
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถเปลี่ยนสถานะหน้าแรกได้ในขณะนี้',
        confirmButtonColor: '#ef4444',
      });
    } finally {
      setTogglingPortal(false);
    }
  };

  // Get department name helper
  const getDeptName = (deptId) => {
    const d = departments.find((x) => x.id === deptId);
    return d ? d.name : 'ไม่ระบุ';
  };

  // Preset recommended icons for quick selection
  const PRESET_ICONS = [
    { emoji: '📁', label: 'เอกสาร' },
    { emoji: '📊', label: 'สถิติ/แผน' },
    { emoji: '🛠️', label: 'บริการ' },
    { emoji: '👩‍⚕️', label: 'พยาบาล' },
    { emoji: '🛡️', label: 'ปกครอง' },
    { emoji: '🚗', label: 'ยานพาหนะ' },
    { emoji: '🎓', label: 'การศึกษา' },
    { emoji: '📦', label: 'พัสดุ' },
    { emoji: '🔧', label: 'ซ่อมบำรุง' },
    { emoji: '🏢', label: 'องค์กร' },
    { emoji: '📍', label: 'จุดบริการ' },
    { emoji: '🔗', label: 'ลิงก์ทั่วไป' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10 border-b border-slate-100 rounded-2xl mb-8">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              🛠️ ส่วนการจัดการ (Admin Backend)
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-1">
              เพิ่ม ลบ และแก้ไข ระบบงานต่างๆ ในศูนย์บริการ (E-Service)
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-colors cursor-pointer shadow-sm"
            >
              ดูหน้าเว็บจริง
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-sm font-bold transition-colors cursor-pointer shadow-sm flex items-center gap-2"
            >
              <span>🚪</span> ออกจากระบบ
            </button>
          </div>
        </div>
      </div>

      {dbError && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 text-center max-w-2xl mx-auto my-8 animate-fadeIn shadow-sm">
          <div className="text-3xl mb-2">⚠️</div>
          <h3 className="text-sm font-bold text-red-800 mb-1">ไม่สามารถดึงข้อมูลระบบงานได้</h3>
          <p className="text-sm text-red-600 mb-4 leading-relaxed">
            เซิร์ฟเวอร์ฐานข้อมูลยังไม่ได้เปิดทำงาน กรุณาเปิดโปรแกรม <b>XAMPP Control Panel</b> แล้วกดปุ่ม <b>Start</b> ที่แถว <b>MySQL</b> ให้เป็นสีเขียว
          </p>
          <button
            type="button"
            onClick={fetchAdminData}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold transition-all shadow-sm"
          >
            🔄 รีเฟรชข้อมูล
          </button>
        </div>
      )}

      {/* Global Portal Open/Close Control Panel */}
      <div className={`rounded-2xl p-5 mb-8 border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
        portalClosed
          ? 'bg-rose-50/90 border-rose-200'
          : 'bg-emerald-50/70 border-emerald-200'
      }`}>
        <div className="flex items-start sm:items-center gap-3.5">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 shadow-xs ${
            portalClosed ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
          }`}>
            {portalClosed ? '🔒' : '🌐'}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-slate-800">
                สถานะการเข้าถึงหน้าแรก (Portal Access)
              </h2>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                portalClosed
                  ? 'bg-rose-600 text-white'
                  : 'bg-emerald-600 text-white'
              }`}>
                {portalClosed ? 'ปิดให้บริการชั่วคราว' : 'เปิดใช้งานปกติ'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {portalClosed
                ? `ข้อความแจ้งเตือนปัจจุบัน: "${portalMessage}"`
                : 'ผู้ใช้ทั่วไปสามารถเข้าถึงระบบงานทั้งหมดบนหน้าแรกได้ตามปกติ'}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={togglingPortal}
          onClick={handleTogglePortal}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer flex items-center gap-2 flex-shrink-0 disabled:opacity-60 ${
            portalClosed
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white'
          }`}
        >
          {portalClosed ? (
            <><span>🔓</span> เปิดใช้งานหน้าแรก</>
          ) : (
            <><span>🔒</span> ปิดหน้าแรกชั่วคราว</>
          )}
        </button>
      </div>

      {/* Site Theme Management Panel */}
      <ThemeSettingsPanel />

      {/* Form Panel (Create / Edit) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 mb-10">
        <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
          <span className="text-lg">{editId ? '✏️' : '➕'}</span>
          <h2 className="font-bold text-sm text-slate-800">
            {editId ? 'แก้ไขข้อมูลระบบงาน' : 'เพิ่มระบบงานใหม่เข้าสู่พอร์ทัล'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Department selection */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">ฝ่ายที่เกี่ยวข้อง *</label>
              <select
                name="department_id"
                value={formData.department_id}
                onChange={handleChange}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-amber-500 font-medium"
                required
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {/* System Name */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">ชื่อระบบงาน *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="เช่น ระบบสารสนเทศงานปกครอง"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-amber-500 font-medium"
                required
              />
            </div>

            {/* Icon Emoji */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">ไอคอนประจำระบบ (Emoji)</label>
              <input
                type="text"
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                placeholder="🔗"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-amber-500 font-medium text-center"
              />
              {/* Quick select presets */}
              <div className="mt-2">
                <span className="text-[11px] text-slate-400 block mb-1">ไอคอนแนะนำ (คลิกเพื่อเลือก):</span>
                <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto p-1 bg-slate-50 border border-slate-200/60 rounded-lg">
                  {PRESET_ICONS.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, icon: item.emoji }))}
                      className="px-1.5 py-0.5 bg-white hover:bg-amber-50 border border-slate-200 rounded text-xs text-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
                      title={item.label}
                    >
                      <span>{item.emoji}</span>
                      <span className="text-[9px] text-slate-500 hidden xl:inline">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Description */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">คำอธิบายเพิ่มเติม</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="2"
                placeholder="อธิบายคุณสมบัติหรือเป้าหมายของระบบงานโดยย่อ"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-amber-500 font-medium resize-y"
              ></textarea>
            </div>

            {/* URL Link */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">ลิงก์ URL *</label>
              <input
                type="text"
                name="url"
                value={formData.url}
                onChange={handleChange}
                placeholder="https://example.com/system หรือ #"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-amber-500 font-medium"
                required
              />
            </div>
          </div>

          {/* Development status checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="is_dev"
              name="is_dev"
              checked={formData.is_dev}
              onChange={handleChange}
              className="w-4 h-4 text-amber-600 bg-slate-50 border-slate-300 rounded-focus:ring-amber-500 cursor-pointer"
            />
            <label htmlFor="is_dev" className="text-sm font-semibold text-slate-700 cursor-pointer">
              ตั้งสถานะเป็น &ldquo;กำลังพัฒนา / ปรับปรุง&rdquo;
            </label>
          </div>

          {/* Submit Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            {editId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                ยกเลิกการแก้ไข
              </button>
            )}
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 transition-all shadow-xs cursor-pointer"
            >
              {editId ? '💾 บันทึกการอัปเดต' : '➕ เพิ่มระบบงาน'}
            </button>
          </div>
        </form>
      </div>

      {/* Systems Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <span>📋</span> รายการระบบงานทั้งหมด
          </h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">กำลังโหลดข้อมูลตาราง...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold whitespace-nowrap">
                  <th className="p-3.5 pl-5 w-12 text-center">ไอคอน</th>
                  <th className="p-3.5">ชื่อระบบงาน</th>
                  <th className="p-3.5">สังกัดฝ่ายงาน</th>
                  <th className="p-3.5 text-center">เข้าชม</th>
                  <th className="p-3.5 text-center">คะแนน / ข้อเสนอแนะ</th>
                  <th className="p-3.5 text-center">สถานะ</th>
                  <th className="p-3.5 pr-5 text-right w-44">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {services.map((service) => {
                  const avg = service.rating_count
                    ? (service.rating_sum / service.rating_count).toFixed(1)
                    : '-';

                  return (
                    <tr key={service.id} className="hover:bg-slate-50/70 transition-colors whitespace-nowrap">
                      {/* Icon */}
                      <td className="p-3.5 pl-5 text-center text-base">{service.icon}</td>

                      {/* Name & Desc */}
                      <td className="p-3.5 font-semibold text-slate-900">
                        {service.name}
                      </td>

                      {/* Department */}
                      <td className="p-3.5 text-slate-600 font-medium">
                        {getDeptName(service.department_id)}
                      </td>

                      {/* Views */}
                      <td className="p-3.5 text-center font-bold text-slate-600">
                        {service.views}
                      </td>

                      {/* Rating & Feedback Button */}
                      <td className="p-3.5 text-center">
                        {service.rating_count > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleOpenReviews(service)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/80 hover:bg-amber-100 hover:border-amber-300 transition-all cursor-pointer shadow-2xs group"
                            title="คลิกเพื่อดูรายการข้อเสนอแนะทั้งหมด"
                          >
                            <span>⭐ {avg}</span>
                            <span className="text-[10px] bg-amber-200/70 text-amber-900 px-1.5 py-0.5 rounded-full group-hover:bg-amber-300/80 transition-colors">
                              {service.rating_count} ข้อเสนอแนะ 💬
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenReviews(service)}
                            className="text-slate-300 hover:text-slate-500 font-normal text-xs transition-colors cursor-pointer"
                            title="ยังไม่มีข้อเสนอแนะ (คลิกเพื่อดู)"
                          >
                            ไม่มีรีวิว
                          </button>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-3.5 text-center">
                        {service.is_dev ? (
                          <span className="bg-amber-50 text-amber-700 border border-amber-200/60 font-semibold px-2 py-0.5 rounded-full text-[11px]">
                            กำลังปรับปรุง
                          </span>
                        ) : (
                          <span className="bg-green-50 text-green-700 border border-green-200/60 font-semibold px-2 py-0.5 rounded-full text-[11px]">
                            พร้อมใช้งาน
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 pr-5 text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenReviews(service)}
                          className="px-2 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer"
                          title="ดูข้อเสนอแนะ"
                        >
                          💬 รีวิว
                        </button>
                        <button
                          onClick={() => handleEdit(service)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          แก้ไข
                        </button>
                        <button
                          onClick={() => handleDelete(service.id, service.name)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reviews Feedback Modal */}
      {selectedReviewService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-scaleUp">
            {/* Modal Header */}
            <div className="p-5 sm:px-6 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shadow-xs">
                  {selectedReviewService.icon}
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-800">
                    ข้อเสนอแนะ: {selectedReviewService.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    สังกัด: {getDeptName(selectedReviewService.department_id)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReviewService(null)}
                className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition-colors text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Review Stats Bar */}
            <div className="px-6 py-3 bg-amber-50/50 border-b border-amber-100 flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">คะแนนเฉลี่ย:</span>
                <span className="font-black text-amber-600 text-base">
                  ⭐ {selectedReviewService.rating_count ? (selectedReviewService.rating_sum / selectedReviewService.rating_count).toFixed(1) : '0.0'}
                </span>
              </div>
              <div className="text-slate-500 font-medium">
                ทั้งหมด <span className="font-bold text-slate-800">{reviewsList.length}</span> รายการ
              </div>
            </div>

            {/* Review List */}
            <div className="p-5 sm:px-6 overflow-y-auto space-y-3 flex-1">
              {reviewsLoading ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  <div className="inline-block w-6 h-6 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                  <p>กำลังโหลดข้อเสนอแนะ...</p>
                </div>
              ) : reviewsList.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <div className="text-4xl mb-2">💬</div>
                  <p className="font-bold text-slate-600 text-sm">ยังไม่มีข้อเสนอแนะสำหรับระบบงานนี้</p>
                  <p className="text-xs text-slate-400 mt-0.5">เมื่อมีผู้ใช้งานส่งแบบประเมิน ข้อมูลจะปรากฏที่นี่</p>
                </div>
              ) : (
                reviewsList.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:border-slate-300 transition-colors flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-amber-500 font-bold text-sm tracking-wider">
                          {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                        </span>
                        <span className="text-xs font-bold text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-200/60">
                          {rev.rating} / 5
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400 font-medium">
                          {new Date(rev.created_at).toLocaleString('th-TH', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-lg transition-colors cursor-pointer text-xs"
                          title="ลบข้อเสนอแนะนี้"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-slate-700 font-medium bg-white p-3 rounded-xl border border-slate-100 shadow-2xs leading-relaxed">
                      {rev.comment ? rev.comment : <span className="text-slate-300 italic">ไม่มีข้อความเพิ่มเติม (ให้คะแนนดาวอย่างเดียว)</span>}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReviewService(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
