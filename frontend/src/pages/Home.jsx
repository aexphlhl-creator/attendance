import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import BrandLogo from '../components/BrandLogo';
import ThemeToggle from '../components/ThemeToggle';
import BannerCarousel from '../components/BannerCarousel';

/**
 * QRollCall Landing / Home Page
 * Precision implementation of Pages 1, 2, and 3 of the Design Specification:
 * - Geometric hierarchy: rounded-lg (8px) cards, rounded-md (6px) buttons/inputs, 1px hairline borders
 * - Color specification:
 *   * Dark Canvas: #0B0F17 / #12172B with high-contrast text and signature #D4FF5E lime accents
 *   * Light Canvas: #F4F3EE with #FFFFFF surfaces, #E2E8F0 hairline borders, #0F172A primary text
 * - Responsive viewport: mobile-first fluid layout across 375px to 1920px
 * - Vector branding with official QRollCall mark
 */
const Home = () => {
  const navigate = useNavigate();
  const { isDarkMode, getCardStyle } = useContext(ThemeContext);

  // Active FAQ Accordion item index
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Testimonial Carousel Index
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Newsletter subscription state
  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const testimonials = [
    {
      quote: '“Tính năng đánh giá trực tiếp giúp giảng viên và học viên kết nối hiệu quả hơn sau mỗi buổi học.”',
      author: 'Cô Mai Anh, Giảng viên chuyên đề Cloud',
    },
    {
      quote: '“Hiện tượng điểm danh hộ hay gian lận sĩ số đã hoàn toàn biến mất ngay trong tuần đầu tiên áp dụng.”',
      author: 'ThS. Hoàng Tuấn, Phụ trách đào tạo CNTT',
    },
    {
      quote: '“Học viên quét mã chưa tới 3 giây, buổi học bắt đầu đúng giờ và quản lý hồ sơ lớp học cực kỳ nhẹ nhàng.”',
      author: 'Thầy Đức Huy, Giảng viên VMware & Hệ thống',
    },
  ];

  const faqs = [
    {
      q: 'Hệ thống điểm danh QR hoạt động như thế nào?',
      a: 'Giảng viên mở buổi học và hiển thị mã QR trên máy chiếu lớp học. Học viên chỉ cần dùng điện thoại quét mã để điểm danh, dữ liệu có mặt được cập nhật ngay lập tức theo thời gian thực.',
    },
    {
      q: 'Hệ thống chống điểm danh hộ như thế nào?',
      a: 'Mã QR tự động xoay và làm mới định kỳ. Mỗi lượt quét được xác thực gắn chặt với định danh thiết bị của từng học viên, ngăn chặn hoàn toàn việc chụp ảnh gửi ra ngoài để điểm danh hộ.',
    },
    {
      q: 'Lợi ích dành cho giảng viên là gì?',
      a: 'Tạo buổi học chỉ với 1 cú nhấp chuột, theo dõi danh sách học viên có mặt trực tiếp và tải báo cáo tổng kết chuyên cần bất cứ khi nào.',
    },
    {
      q: 'Lợi ích dành cho trung tâm và quản trị viên?',
      a: 'Giám sát toàn diện theo khóa học, chuyên đề và lớp học; báo cáo thống kê trực quan và dễ dàng xuất dữ liệu ra file Excel/CSV.',
    },
  ];

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (subscribeEmail.trim()) {
      setSubscribed(true);
      setSubscribeEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className="min-h-screen w-full font-sans transition-colors duration-150 overflow-x-hidden"
      style={{
        backgroundColor: isDarkMode ? '#18191c' : '#f9f9f3',
        color: isDarkMode ? '#FFFFFF' : '#2c2c2c',
      }}
    >
      {/* ============================================================== */}
      {/* 1. TOP NAVIGATION BAR (Robusta Customization)                   */}
      {/* ============================================================== */}
      <header
        className="sticky top-0 z-50 w-full border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: isDarkMode ? 'rgba(24, 25, 28, 0.96)' : 'rgba(249, 249, 243, 0.98)',
          borderColor: isDarkMode ? '#35363e' : '#ecece6',
        }}
      >
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <BrandLogo size="md" clickable={true} />

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider uppercase">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="text-[#444444] dark:text-slate-300 hover:text-[#de3400] dark:hover:text-[#ff795c] transition-colors cursor-pointer"
            >
              Tính năng
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('benefits')}
              className="text-[#444444] dark:text-slate-300 hover:text-[#de3400] dark:hover:text-[#ff795c] transition-colors cursor-pointer"
            >
              Lợi ích
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="text-[#444444] dark:text-slate-300 hover:text-[#de3400] dark:hover:text-[#ff795c] transition-colors cursor-pointer"
            >
              Hỏi đáp
            </button>
          </nav>

          {/* Right Action: Theme Toggle, Quick Check-in & Sign in */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => navigate('/checkin')}
              className="h-9 px-4 rounded-md border font-semibold text-xs sm:text-sm transition-colors cursor-pointer hidden sm:flex items-center justify-center"
              style={{
                borderColor: '#ff5833',
                color: '#ff5833',
              }}
            >
              Điểm danh ngay
            </button>
            <button
              type="button"
              onClick={() => navigate('/auth/login')}
              className="h-9 px-5 rounded-md font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-xs flex items-center justify-center hover:bg-[#de3400]"
              style={{
                backgroundColor: '#ff5833',
                color: '#ffffff',
              }}
            >
              Đăng nhập
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================== */}
      {/* 2. ROBUSTA BANNER SLIDER & HERO SECTION                        */}
      {/* ============================================================== */}
      <section
        className="w-full py-8 sm:py-12 border-b relative overflow-hidden transition-colors"
        style={{
          backgroundColor: isDarkMode ? '#131417' : '#f9f9f3',
          borderColor: isDarkMode ? '#35363e' : '#ecece6',
        }}
      >
        <div className="w-full max-w-7xl mx-auto px-4 xs:px-6 sm:px-8 md:px-10">
          {/* Main 5-Slide Banner Carousel (Tự động chuyển mỗi 7-8s) */}
          <div className="mb-10">
            <BannerCarousel autoPlayInterval={7500} />
          </div>

          {/* Institutional Hero Info Strip below Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
            {/* Left Content (col-span-7) */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#ff5833]/30 bg-[#ff5833]/10 text-xs font-semibold text-[#ff5833]">
                <span className="w-2 h-2 rounded-full bg-[#ff5833] animate-pulse" />
                <span>Trung tâm Công nghệ và Đào tạo Robusta · Smart Attendance System</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12]" style={{ color: isDarkMode ? '#FFFFFF' : '#2c2c2c' }}>
                Hệ thống Quản lý & <br />
                <span className="text-[#ff5833]">Điểm danh QR Thông minh</span>
              </h1>

              <p className="text-sm sm:text-base max-w-xl font-normal leading-relaxed text-slate-600 dark:text-slate-300">
                Nhanh chóng · Chính xác · Chống gian lận. Giải pháp điểm danh mã QR động dành riêng cho học viên, giảng viên và quản trị viên tại các lớp học và khóa đào tạo Robusta.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-3.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => navigate('/checkin')}
                  className="h-11 px-6 rounded-md font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-md flex items-center justify-center hover:bg-[#de3400]"
                  style={{
                    backgroundColor: '#ff5833',
                    color: '#ffffff',
                  }}
                >
                  Quét mã / Điểm danh ngay
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/auth/login')}
                  className="h-11 px-6 rounded-md font-semibold text-xs sm:text-sm border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-white bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center justify-center"
                >
                  Đăng nhập quản trị / giảng viên
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="h-11 px-5 rounded-md font-semibold text-xs sm:text-sm text-slate-600 dark:text-slate-300 hover:underline cursor-pointer flex items-center justify-center"
                >
                  Khám phá tính năng
                </button>
              </div>
            </div>

            {/* Right Mockup: Live Mobile Device Interface (col-span-5) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[320px] sm:max-w-[340px] rounded-3xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1f2025] p-5 shadow-xl relative select-none">
                {/* Status Bar */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-mono font-medium text-emerald-700 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Lớp học đang diễn ra</span>
                  </div>
                  <div className="inline-flex items-center gap-1 bg-[#ff5833]/10 text-[#ff5833] text-[10px] font-bold px-2 py-0.5 rounded-md border border-[#ff5833]/20">
                    <span>Mã QR Động</span>
                  </div>
                </div>

                {/* Central Scanner Graphic with Signature Robusta Orange Brackets */}
                <div className="my-5 relative py-8 px-5 rounded-2xl bg-[#f9f9f3] dark:bg-[#18191c] border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
                  <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#ff5833] rounded-tl" />
                  <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#ff5833] rounded-tr" />
                  <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#ff5833] rounded-bl" />
                  <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#ff5833] rounded-br" />

                  {/* Dynamic QR Inner Simulation */}
                  <div className="w-24 h-24 rounded-lg bg-white dark:bg-[#24252a] border border-slate-200 dark:border-slate-700 p-2 flex flex-col justify-between shadow-xs">
                    <div className="flex justify-between">
                      <div className="w-5 h-5 rounded-xs border-2 border-[#ff5833] p-0.5">
                        <div className="w-full h-full bg-[#ff5833]" />
                      </div>
                      <div className="w-5 h-5 rounded-xs border-2 border-[#ff5833] p-0.5">
                        <div className="w-full h-full bg-[#ff5833]" />
                      </div>
                    </div>
                    <div className="flex justify-center gap-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-xs" />
                      <div className="w-2 h-2 bg-slate-800 dark:bg-white rounded-xs" />
                      <div className="w-2 h-2 bg-[#ff5833] rounded-xs" />
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="w-5 h-5 rounded-xs border-2 border-[#ff5833] p-0.5">
                        <div className="w-full h-full bg-[#ff5833]" />
                      </div>
                      <div className="w-3 h-3 bg-[#ff5833] rounded-xs" />
                    </div>
                  </div>

                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-mono">Tự động làm mới mỗi 15s</span>
                </div>

                {/* Bottom Trigger Action */}
                <button
                  type="button"
                  onClick={() => navigate('/checkin')}
                  className="w-full h-10 rounded-md font-bold text-xs cursor-pointer shadow-xs transition-all hover:bg-[#de3400] flex items-center justify-center"
                  style={{
                    backgroundColor: '#ff5833',
                    color: '#ffffff',
                  }}
                >
                  Quét mã để điểm danh
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. SECTION: TẠI SAO CHỌN ROBUSTA?                              */}
      {/* ============================================================== */}
      <section id="features" className="w-full py-16 sm:py-20 border-b" style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}>
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44">
          <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl xl-lg:text-4xl font-bold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
              Tại sao chọn giải pháp của Robusta?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 xl-lg:grid-cols-3 2xl-lg:grid-cols-3 gap-6 xl-lg:gap-8 2xl-lg:gap-10">
            {/* Card 1: Instant precision */}
            <div
              className="rounded-lg border p-6 shadow-none flex flex-col justify-between"
              style={getCardStyle()}
            >
              <div>
                <div className="w-9 h-9 rounded-md flex items-center justify-center bg-[#ff5833] text-white mb-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                  Chính xác tức thì
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Sĩ số lớp học được cập nhật theo thời gian thực với độ chuẩn xác tuyệt đối cho từng buổi đào tạo.
                </p>
              </div>
            </div>

            {/* Card 2: Fraud-proof */}
            <div
              className="rounded-lg border p-6 shadow-none flex flex-col justify-between"
              style={getCardStyle()}
            >
              <div>
                <div className="w-9 h-9 rounded-md flex items-center justify-center bg-[#ff5833] text-white mb-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                  Ngăn chặn gian lận
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Mã QR động xoay liên tục kết hợp định danh thiết bị duy nhất ngăn chặn 100% việc điểm danh hộ.
                </p>
              </div>
            </div>

            {/* Card 3: Engage students */}
            <div
              className="rounded-lg border p-6 shadow-none flex flex-col justify-between"
              style={getCardStyle()}
            >
              <div>
                <div className="w-9 h-9 rounded-md flex items-center justify-center bg-[#ff5833] text-white mb-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                  Gắn kết học viên
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Thu thập ý kiến đóng góp và đánh giá chất lượng sau mỗi buổi học giúp nâng cao hiệu quả giảng dạy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. SECTION: QUY TRÌNH HOẠT ĐỘNG                                */}
      {/* ============================================================== */}
      <section
        className="w-full py-16 sm:py-20 border-b"
        style={{
          backgroundColor: '#0B0F17',
          borderColor: '#1E293B',
          color: '#FFFFFF',
        }}
      >
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44">
          <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl xl-lg:text-4xl font-bold tracking-tight text-white">
              Quy trình 3 bước đơn giản
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 xl-lg:grid-cols-3 2xl-lg:grid-cols-3 gap-6 xl-lg:gap-8 2xl-lg:gap-10">
            {/* Step 1 */}
            <div className="rounded-lg border border-slate-800 bg-[#12172B] p-6 space-y-4">
              <span className="text-4xl font-bold font-mono tracking-tight text-[#ff5833]">
                1
              </span>
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight">
                  Giảng viên mở buổi học
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                  Chọn môn học trong danh sách và trình chiếu mã QR động toàn màn hình trên máy chiếu lớp học.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="rounded-lg border border-slate-800 bg-[#12172B] p-6 space-y-4">
              <span className="text-4xl font-bold font-mono tracking-tight text-[#ff5833]">
                2
              </span>
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight">
                  Học viên quét mã điểm danh
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                  Dùng điện thoại quét mã QR động, hệ thống tự động nhận diện và khóa phiên theo thiết bị hợp lệ.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="rounded-lg border border-slate-800 bg-[#12172B] p-6 space-y-4">
              <span className="text-4xl font-bold font-mono tracking-tight text-[#ff5833]">
                3
              </span>
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight">
                  Sĩ số cập nhật tức thì
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                  Theo dõi danh sách học viên có mặt theo thời gian thực và dễ dàng xuất báo cáo sau buổi học.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. SECTION: LỢI ÍCH DÀNH CHO MỌI VAI TRÒ                       */}
      {/* ============================================================== */}
      <section id="benefits" className="w-full py-16 sm:py-20 border-b" style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}>
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44">
          <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl xl-lg:text-4xl font-bold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
              Lợi ích cho tất cả người dùng
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 xl-lg:grid-cols-3 2xl-lg:grid-cols-3 gap-8 xl-lg:gap-10 2xl-lg:gap-12">
            {/* For Students */}
            <div className="space-y-3">
              <div className="w-8 h-8 rounded-md flex items-center justify-center text-slate-900 dark:text-[#ff5833] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                Dành cho Học viên
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Quét mã nhanh chóng dưới 3s, gửi đánh giá buổi học và xem thống kê chuyên cần rõ ràng, minh bạch.
              </p>
            </div>

            {/* For Lecturers */}
            <div className="space-y-3">
              <div className="w-8 h-8 rounded-md flex items-center justify-center text-slate-900 dark:text-[#ff5833] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                Dành cho Giảng viên
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Mở buổi học chỉ 1 chạm, kiểm soát sĩ số trực tiếp và tra cứu dữ liệu lịch sử ngay trong tầm tay.
              </p>
            </div>

            {/* For Admins */}
            <div className="space-y-3">
              <div className="w-8 h-8 rounded-md flex items-center justify-center text-slate-900 dark:text-[#ff5833] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-base font-semibold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                Dành cho Quản trị viên
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Giám sát tập trung toàn viện, phân tích báo cáo chi tiết và ngăn ngừa gian lận chuyên cần hiệu quả.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. SECTION: WHAT EDUCATORS SAY (Design Spec Page 2)            */}
      {/* ============================================================== */}
      <section
        className="w-full py-20 border-b"
        style={{
          backgroundColor: '#0B0F17',
          borderColor: '#1E293B',
          color: '#FFFFFF',
        }}
      >
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44 text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#ff795c]">
            Đánh giá từ giảng viên & học viên
          </p>

          <blockquote className="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-snug">
            {testimonials[activeTestimonial].quote}
          </blockquote>

          <p className="text-xs sm:text-sm font-medium text-[#ff795c]">
            {testimonials[activeTestimonial].author}
          </p>

          {/* Testimonial Dot Switchers */}
          <div className="pt-4 flex items-center justify-center gap-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveTestimonial(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeTestimonial === idx ? 'w-6 bg-[#ff5833]' : 'w-2 bg-slate-700 hover:bg-slate-600'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 7. SECTION: CÂU HỎI THƯỜNG GẶP (FAQ)                          */}
      {/* ============================================================== */}
      <section id="faq" className="w-full py-16 sm:py-20 border-b" style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}>
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44">
          <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl xl-lg:text-4xl font-bold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
              Câu hỏi thường gặp
            </h2>
          </div>

          <div className="w-full max-w-5xl xl-lg:max-w-6xl 2xl:max-w-7xl 3xl:max-w-screen-2xl mx-auto space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-lg border overflow-hidden shadow-none transition-colors"
                  style={getCardStyle()}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-semibold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                      {faq.q}
                    </span>
                    <span className="text-slate-400 shrink-0 text-sm font-mono font-bold">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      className="px-5 pb-4 pt-1 text-xs sm:text-sm border-t leading-relaxed text-slate-600 dark:text-slate-400"
                      style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 8. SECTION: ĐỊNH HƯỚNG PHÁT TRIỂN HỆ THỐNG                    */}
      {/* ============================================================== */}
      <section
        className="w-full py-16 sm:py-20 border-b"
        style={{
          backgroundColor: '#0B0F17',
          borderColor: '#1E293B',
          color: '#FFFFFF',
        }}
      >
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44">
          <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl xl-lg:text-4xl font-bold tracking-tight text-white">
              Định hướng phát triển tiếp theo
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 xl-lg:grid-cols-3 2xl-lg:grid-cols-3 gap-6 xl-lg:gap-8 2xl-lg:gap-10">
            {/* Card 1: Sắp ra mắt */}
            <div className="rounded-lg border border-slate-800 bg-[#12172B] p-6 space-y-3">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#ff5833]">
                Sắp ra mắt
              </span>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                Bảng điều khiển phân tích chuyên sâu mức độ gắn kết và tỷ lệ chuyên cần học viên.
              </p>
            </div>

            {/* Card 2: Giai đoạn tiếp */}
            <div className="rounded-lg border border-slate-800 bg-[#12172B] p-6 space-y-3">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#ff5833]">
                Giai đoạn tiếp
              </span>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                Tích hợp công nghệ nhận diện khuôn mặt AI bổ trợ tăng cường an toàn điểm danh.
              </p>
            </div>

            {/* Card 3: Mở rộng */}
            <div className="rounded-lg border border-slate-800 bg-[#12172B] p-6 space-y-3">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#ff5833]">
                Mở rộng
              </span>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                Đồng bộ tự động với các hệ thống quản lý học tập (LMS) và đào tạo trực tuyến.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 9. SECTION: CTA BANNER                                         */}
      {/* ============================================================== */}
      <section
        className="w-full py-16 sm:py-20 text-center select-none"
        style={{
          backgroundColor: '#ff5833',
          color: '#ffffff',
        }}
      >
        <div className="w-full max-w-4xl xl-lg:max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl mx-auto px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Sẵn sàng nâng cấp quy trình điểm danh?
          </h2>
          <p className="text-xs sm:text-sm text-white/90 max-w-md mx-auto font-medium">
            Tài khoản được cấp bởi trung tâm đào tạo Robusta. Đăng nhập hoặc xem hướng dẫn nhận quyền truy cập.
          </p>

          <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => navigate('/auth/login')}
              className="h-10 px-6 rounded-md font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-md flex items-center justify-center bg-white text-[#ff5833] hover:bg-slate-100"
            >
              Đăng nhập ngay
            </button>
            <button
              type="button"
              onClick={() => navigate('/request-access')}
              className="h-10 px-6 rounded-md font-semibold text-xs sm:text-sm border border-white text-white bg-transparent hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
            >
              Hướng dẫn nhận tài khoản
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 10. FOOTER                                                     */}
      {/* ============================================================== */}
      <footer
        className="w-full pt-16 pb-12 text-slate-400 text-xs"
        style={{
          backgroundColor: '#080C14',
          color: '#94A3B8',
        }}
      >
        <div className="w-full px-4 2xs:px-4 xs:px-6 sm:px-8 md:px-10 md-sm:px-12 lg:px-14 xl:px-16 xl-lg:px-20 2xl:px-24 2xl-md:px-28 2xl-lg:px-32 3xl:px-44">
          <div className="grid grid-cols-1 md:grid-cols-12 xl-lg:grid-cols-12 2xl-lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
            {/* Col 1: Brand & Bio (col-span-4) */}
            <div className="md:col-span-4 space-y-3">
              <BrandLogo size="md" theme="dark" clickable={true} />
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Hệ thống quản lý và điểm danh thông minh qua mã QR dành riêng cho học viên và giảng viên Robusta.
              </p>
            </div>

            {/* Col 2: Quick Links (col-span-2) */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Liên kết nhanh
              </h4>
              <ul className="space-y-2">
                <li>
                  <button type="button" onClick={() => scrollToSection('features')} className="hover:text-white cursor-pointer">
                    Tính năng
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('benefits')} className="hover:text-white cursor-pointer">
                    Lợi ích
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('faq')} className="hover:text-white cursor-pointer">
                    Hỏi đáp
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/request-access')} className="hover:text-white cursor-pointer">
                    Hỗ trợ
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Resources (col-span-2) */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Tài nguyên
              </h4>
              <ul className="space-y-2">
                <li>
                  <a href="#features" className="hover:text-white">
                    Tài liệu hướng dẫn
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white">
                    Khóa đào tạo Robusta
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white">
                    Chính sách bảo mật
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Stay Updated (col-span-4) */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Nhận thông tin mới nhất
              </h4>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={subscribeEmail}
                  onChange={(e) => setSubscribeEmail(e.target.value)}
                  placeholder="Địa chỉ email của bạn"
                  className="h-9 px-3 rounded-md bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 w-full focus:outline-hidden focus:border-[#ff5833]"
                />
                <button
                  type="submit"
                  className="h-9 px-4 rounded-md font-bold text-xs cursor-pointer transition-colors shrink-0 hover:bg-[#de3400]"
                  style={{
                    backgroundColor: '#ff5833',
                    color: '#ffffff',
                  }}
                >
                  Đăng ký
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-[#ff795c] font-medium">
                  Cảm ơn bạn đã đăng ký nhận thông tin từ Robusta!
                </p>
              )}
              <div className="pt-2 space-y-1 text-slate-400">
                <p className="font-mono text-xs">Email: learn@robusta.vn</p>
                <p className="font-mono text-xs">Hotline: (+84) 939 586 168</p>
              </div>
            </div>
          </div>

          {/* Bottom Legal Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
            <p>© {new Date().getFullYear()} Robusta Technology & Training Center. Tất cả các quyền được bảo lưu.</p>
            <div className="flex items-center gap-6">
              <span className="hover:text-slate-400 cursor-pointer">Điều khoản</span>
              <span className="hover:text-slate-400 cursor-pointer">Bảo mật</span>
              <span className="hover:text-slate-400 cursor-pointer">Cookies</span>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-white cursor-pointer font-medium"
              >
                Về đầu trang ↑
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
