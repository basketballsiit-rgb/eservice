'use client';

import React, { useState, useEffect, useRef } from 'react';
import HeroStats from '@/components/HeroStats';
import DepartmentSection from '@/components/DepartmentSection';
import ServiceCard from '@/components/ServiceCard';
import { DeptIcon } from '@/components/ModernIcon';
import { useSiteTheme } from '@/components/ThemeProvider';

export default function HomePage() {
  const { isNewYear } = useSiteTheme();
  const [departments, setDepartments] = useState([]);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('all');
  const [favorites, setFavorites] = useState([]);
  const [toastMessage, setToastMessage] = useState('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [portalClosed, setPortalClosed] = useState(false);
  const [portalClosedMessage, setPortalClosedMessage] = useState('ระบบปิดให้บริการชั่วคราว ขออภัยในความไม่สะดวก');

  const searchInputRef = useRef(null);

  // Load favorites from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('npc_pinned_services');
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to read pinned services from localStorage', e);
    }
  }, []);

  // Scroll listener for Back to Top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 350) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard shortcut: Ctrl+K or '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        return;
      }
      if ((e.ctrlKey && e.key.toLowerCase() === 'k') || e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Toast notification helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 2500);
  };

  // Toggle favorite / pin with Toast Feedback
  const handleToggleFavorite = (serviceId, serviceName) => {
    setFavorites((prev) => {
      let updated;
      const isCurrentlyFav = prev.includes(serviceId);
      if (isCurrentlyFav) {
        updated = prev.filter((id) => id !== serviceId);
        showToast(`ยกเลิกการปักหมุด "${serviceName || 'ระบบงาน'}" แล้ว`);
      } else {
        updated = [...prev, serviceId];
        showToast(`⭐ ปักหมุด "${serviceName || 'ระบบงาน'}" ไว้ด้านบนเรียบร้อย`);
      }
      try {
        localStorage.setItem('npc_pinned_services', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save pinned services to localStorage', e);
      }
      return updated;
    });
  };

  // Back to Top smooth scroll
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      setDbError(false);
      setErrorMessage('');
      const [settingsRes, servicesRes, statsRes] = await Promise.all([
        fetch('/api/settings'),
        fetch('/api/services'),
        fetch('/api/stats'),
      ]);

      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        setPortalClosed(Boolean(sData.portalClosed));
        if (sData.message) setPortalClosedMessage(sData.message);
      }

      if (servicesRes.ok) {
        const data = await servicesRes.json();
        if (data.dbError) {
          setDbError(true);
          setErrorMessage(data.message || '');
        } else {
          setDepartments(data.departments || []);
          setServices(data.services || []);
        }
      } else {
        const errData = await servicesRes.json().catch(() => ({}));
        setDbError(true);
        setErrorMessage(errData.message || `HTTP ${servicesRes.status}`);
      }
      if (statsRes.ok) {
        const st = await statsRes.json();
        setStats(st);
      }
    } catch (err) {
      console.error('Error fetching home data:', err);
      setDbError(true);
      setErrorMessage(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update specific service state dynamically when a review is added
  const handleUpdateService = (id, updatedFields) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updatedFields } : s))
    );
  };

  // Filter services by search query
  const filteredServices = services.filter((s) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      (s.name && s.name.toLowerCase().includes(q)) ||
      (s.description && s.description.toLowerCase().includes(q))
    );
  });

  // Pinned/Favorite services list
  const pinnedServices = services.filter(
    (s) => favorites.includes(s.id) && filteredServices.some((fs) => fs.id === s.id)
  );

  // Most popular services (top 4 by view count, with > 5 views)
  const popularServices = [...filteredServices]
    .filter((s) => !favorites.includes(s.id))
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 4);

  // Sort departments by service count descending (most services first: บริหาร 8 > วิชาการ 7 > ยุทธศาสตร์ 3 > กิจการ 1)
  const sortedDepartments = [...departments].sort((a, b) => {
    const countA = services.filter((s) => s.department_id === a.id).length;
    const countB = services.filter((s) => s.department_id === b.id).length;
    return countB - countA;
  });

  // Departments to display based on selected department tab
  const visibleDepartments = sortedDepartments.filter((dept) => {
    if (selectedDeptId === 'all') return true;
    return String(dept.id) === String(selectedDeptId);
  });

  // Helper to get clean department title (without redundant "ฝ่าย")
  const getShortDeptName = (fullName) => {
    if (!fullName) return '';
    return fullName.replace(/^ฝ่าย/, '').trim();
  };

  // If portal is globally closed by admin, block access to all systems on homepage
  if (!loading && portalClosed) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 animate-fadeIn">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl p-8 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-5 shadow-xs">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-100 text-rose-700 mb-3">
            ระบบปิดให้บริการชั่วคราว
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3">
            ไม่สามารถเข้าใช้งานระบบได้ในขณะนี้
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            {portalClosedMessage}
          </p>
          <div className="border-t border-slate-100 pt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={fetchData}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              🔄 ตรวจสอบสถานะอีกครั้ง
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20 animate-fadeIn relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 backdrop-blur-md text-white text-xs sm:text-sm font-medium py-2.5 px-4 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700/80 animate-fadeIn">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero Section with stats */}
      <HeroStats stats={stats} />

      {/* Sticky Filter Bar on Scroll */}
      <div
        className={`sticky top-16 z-30 backdrop-blur-md border-b py-3 transition-all duration-200 shadow-2xs ${
          isNewYear
            ? 'bg-[#faf8f5]/92 border-amber-200/70'
            : 'bg-[#f8fafc]/90 border-slate-200/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Search Input Box */}
            <div className="w-full md:w-96 relative">
              <div
                className={`bg-white rounded-xl shadow-xs border px-3 py-1.5 flex items-center gap-2 focus-within:ring-2 transition-all ${
                  isNewYear
                    ? 'border-amber-200/90 focus-within:ring-amber-500/80 focus-within:border-amber-500'
                    : 'border-slate-200/90 focus-within:ring-blue-500 focus-within:border-blue-500'
                }`}
              >
                <span className="text-slate-400 text-sm">🔍</span>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาระบบงาน... (พิมพ์ชื่อหรือรายละเอียด)"
                  className="w-full text-xs sm:text-sm text-slate-800 bg-transparent outline-none border-none placeholder:text-slate-400 font-medium py-1"
                />
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer text-xs p-1"
                  >
                    ✕
                  </button>
                ) : (
                  <div className="hidden sm:flex items-center gap-0.5 text-slate-400 font-mono text-[10px]">
                    <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded">Ctrl+K</kbd>
                  </div>
                )}
              </div>
            </div>

            {/* Department Filter Pills */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
              <button
                onClick={() => setSelectedDeptId('all')}
                className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                  selectedDeptId === 'all'
                    ? isNewYear
                      ? 'bg-gradient-to-r from-[#9f1239] to-[#b91c1c] text-white shadow-xs ring-2 ring-amber-400/35'
                      : 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-600/30'
                    : isNewYear
                      ? 'bg-white text-slate-700 hover:bg-amber-50/70 hover:text-slate-900 border border-amber-200/80'
                      : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/90'
                }`}
              >
                <DeptIcon name="all" className="w-3.5 h-3.5" />
                <span>ทั้งหมด</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedDeptId === 'all'
                    ? 'bg-white/20 text-white'
                    : isNewYear
                      ? 'bg-amber-50 text-amber-900 font-bold'
                      : 'bg-slate-100 text-slate-600 font-bold'
                }`}>
                  {filteredServices.length}
                </span>
              </button>

              {sortedDepartments.map((dept) => {
                const active = String(selectedDeptId) === String(dept.id);
                const count = services.filter((s) => {
                  if (s.department_id !== dept.id) return false;
                  if (!searchQuery) return true;
                  const q = searchQuery.toLowerCase().trim();
                  return (
                    (s.name && s.name.toLowerCase().includes(q)) ||
                    (s.description && s.description.toLowerCase().includes(q))
                  );
                }).length;

                const shortName = getShortDeptName(dept.name);

                return (
                  <button
                    key={dept.id}
                    onClick={() => setSelectedDeptId(active ? 'all' : dept.id)}
                    className={`text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                      active
                        ? isNewYear
                          ? 'bg-gradient-to-r from-[#9f1239] to-[#b91c1c] text-white shadow-xs ring-2 ring-amber-400/35'
                          : 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-600/30'
                        : isNewYear
                          ? 'bg-white text-slate-700 hover:bg-amber-50/70 hover:text-slate-900 border border-amber-200/80'
                          : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/90'
                    }`}
                  >
                    <DeptIcon name={dept.name} className="w-3.5 h-3.5" />
                    <span>{shortName}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      active
                        ? 'bg-white/20 text-white'
                        : isNewYear
                          ? 'bg-amber-50 text-amber-900 font-bold'
                          : 'bg-slate-100 text-slate-600 font-bold'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
        {/* Loading Indicator */}
        {loading ? (
          <div className="py-24 text-center text-slate-400">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs font-medium">กำลังโหลดข้อมูลระบบงาน...</p>
          </div>
        ) : dbError ? (
          <div className="bg-red-50/90 border-2 border-red-200 rounded-2xl p-8 text-center max-w-xl mx-auto my-8 animate-fadeIn shadow-sm">
            <div className="text-3xl mb-2">⚠️</div>
            <h3 className="text-sm font-bold text-red-800 mb-1">ไม่สามารถเชื่อมต่อฐานข้อมูลได้</h3>
            {errorMessage && (
              <div className="bg-white/80 border border-red-200 text-red-700 text-xs font-mono p-2.5 rounded-xl my-2 break-all text-left">
                <strong>Error details:</strong> {errorMessage}
              </div>
            )}
            <p className="text-xs text-red-600 mb-4 leading-relaxed">
              กรุณาตรวจสอบว่าเซิร์ฟเวอร์ <b>MySQL</b> ได้เปิดทำงานแล้วหรือไม่
            </p>
            <button
              type="button"
              onClick={fetchData}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              🔄 ลองเชื่อมต่ออีกครั้ง
            </button>
          </div>
        ) : (
          <div key={`${selectedDeptId}-${searchQuery}`} className="animate-fadeIn">
            {/* 1. PINNED / BOOKMARKED SECTION (If any exists) */}
            {pinnedServices.length > 0 && selectedDeptId === 'all' && (
              <div className="mb-10 bg-amber-50/60 border border-amber-200/80 rounded-3xl p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center text-base shadow-2xs">
                      ⭐
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                        ระบบที่ปักหมุดไว้ (Pinned Services)
                      </h2>
                      <p className="text-xs text-slate-500">ระบบงานที่คุณเลือกใช้บ่อย เข้าถึงได้สะดวกรวดเร็ว</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-200/70 text-amber-900">
                    {pinnedServices.length} ระบบ
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {pinnedServices.map((service) => {
                    const dept = departments.find((d) => d.id === service.department_id);
                    return (
                      <ServiceCard
                        key={`fav-${service.id}`}
                        service={service}
                        department={dept}
                        onUpdateService={handleUpdateService}
                        isFavorite={true}
                        onToggleFavorite={handleToggleFavorite}
                        showDeptBadge={true}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. POPULAR / QUICK ACCESS SECTION */}
            {selectedDeptId === 'all' && !searchQuery && popularServices.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center justify-between mb-3.5 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🔥</span>
                    <h2 className="text-sm sm:text-base font-bold text-slate-800">
                      ระบบยอดนิยมที่มีการเข้าใช้งานสูงสุด (Popular Access)
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">เรียงตามยอดการเข้าชม</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {popularServices.map((service) => {
                    const dept = departments.find((d) => d.id === service.department_id);
                    return (
                      <ServiceCard
                        key={`pop-${service.id}`}
                        service={service}
                        department={dept}
                        onUpdateService={handleUpdateService}
                        isFavorite={favorites.includes(service.id)}
                        onToggleFavorite={handleToggleFavorite}
                        showDeptBadge={true}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. MAIN DEPARTMENT SECTIONS */}
            {visibleDepartments.length > 0 && filteredServices.length > 0 ? (
              visibleDepartments.map((dept) => {
                const deptServices = filteredServices.filter(
                  (s) => s.department_id === dept.id
                );

                if (deptServices.length === 0) {
                  return null;
                }

                return (
                  <div key={dept.id} className="mb-12">
                    <DepartmentSection
                      department={dept}
                      serviceCount={deptServices.length}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                      {deptServices.map((service) => (
                        <ServiceCard
                          key={service.id}
                          service={service}
                          department={dept}
                          onUpdateService={handleUpdateService}
                          isFavorite={favorites.includes(service.id)}
                          onToggleFavorite={handleToggleFavorite}
                          showDeptBadge={false}
                        />
                      ))}
                    </div>
                  </div>
                );
              })
            ) : (
              /* Helpful Empty State */
              <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center max-w-lg mx-auto my-12 shadow-sm animate-fadeIn">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 border border-blue-100">
                  🔍
                </div>
                <h3 className="text-base font-bold text-slate-800 mb-1.5">
                  ไม่พบระบบงานที่ตรงกับคำค้นหา &ldquo;{searchQuery}&rdquo;
                </h3>
                <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                  ลองตรวจสอบตัวสะกด หรือค้นหาด้วยคำที่สั้นลง เช่น &ldquo;ลา&rdquo;, &ldquo;ซ่อม&rdquo;, &ldquo;คะแนน&rdquo; หรือกดปุ่มด้านล่างเพื่อแสดงทุกระบบ
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedDeptId('all');
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🔄 ล้างการค้นหา & ดูระบบทั้งหมด</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Back to Top Floating Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          title="กลับสู่ด้านบนสุด"
          className={`fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full shadow-lg border flex items-center justify-center transition-all duration-200 cursor-pointer animate-fadeIn hover:scale-105 active:scale-95 ${
            isNewYear
              ? 'bg-white hover:bg-amber-50 text-amber-800 hover:text-[#9f1239] border-amber-300/80'
              : 'bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 border-slate-200/80'
          }`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      )}
    </div>
  );
}
