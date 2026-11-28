import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';

/**
 * 5 Banners chính thức của Robusta Technology & Training
 */
const BANNER_SLIDES = [
  {
    id: 1,
    image: '/banners/banner-1.jpg',
    alt: 'Robusta - Đào tạo công nghệ thông tin chuyên sâu',
    title: 'Đào tạo Công nghệ thông tin chuyên sâu',
    subtitle: 'Nâng tầm kỹ năng · Sẵn sàng chuyển đổi số',
  },
  {
    id: 2,
    image: '/banners/banner-2.jpg',
    alt: 'Robusta - PL-300T00 Microsoft Power BI Data Analyst',
    title: 'PL-300T00 Microsoft Power BI Data Analyst',
    subtitle: 'Khai giảng định kỳ · Hình thức đào tạo Hybrid',
  },
  {
    id: 3,
    image: '/banners/banner-3.jpg',
    alt: 'Robusta - Triển khai, quản trị hạ tầng ảo hóa VMware vSphere V8',
    title: 'Triển khai, quản trị hạ tầng ảo hóa VMware vSphere [V8]',
    subtitle: 'Khóa học chuẩn hãng VMware · Đào tạo Online & Offline',
  },
  {
    id: 4,
    image: '/banners/banner-4.jpg',
    alt: 'Robusta - Cho thuê phòng đào tạo & hội thảo',
    title: 'Dịch vụ cho thuê phòng đào tạo & hội thảo',
    subtitle: 'Trang thiết bị hiện đại · Giá thuê ưu đãi · Vị trí trung tâm',
  },
  {
    id: 5,
    image: '/banners/banner-5.jpg',
    alt: 'Robusta - Mời giảng viên cộng tác đào tạo',
    title: 'Robusta mời giảng viên cộng tác đào tạo',
    subtitle: 'Hợp tác giảng dạy các khóa học Cloud, DevOps, CyberSecurity, Data',
  },
];

/**
 * BannerCarousel Component
 * Tự động chuyển slide sau mỗi 7-8 giây (mặc định 7500ms)
 * Có hỗ trợ nút Next/Prev, chỉ số chấm tròn, thanh tiến trình và tạm dừng khi di chuột
 */
const BannerCarousel = ({ autoPlayInterval = 7500, className = '' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = BANNER_SLIDES.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  // Tự động chuyển sau mỗi 7 - 8 giây
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [isPaused, autoPlayInterval, nextSlide]);

  return (
    <div
      className={`relative w-full overflow-hidden select-none group rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg bg-[#18191c] ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Banner Display Container */}
      <div className="relative w-full aspect-[16/7] sm:aspect-[21/9] md:aspect-[2.35/1] max-h-[460px] overflow-hidden bg-slate-950 flex items-center justify-center">
        {BANNER_SLIDES.map((slide, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 pointer-events-none scale-105'
              } transition-transform duration-1000`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                className="w-full h-full object-cover object-center"
                loading={idx === 0 ? 'eager' : 'lazy'}
              />
            </div>
          );
        })}

        {/* Previous Button */}
        <button
          type="button"
          onClick={prevSlide}
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-[#ff5833] text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all duration-200 cursor-pointer opacity-80 sm:opacity-0 group-hover:opacity-100 shadow-md"
          aria-label="Previous banner"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Next Button */}
        <button
          type="button"
          onClick={nextSlide}
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-[#ff5833] text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all duration-200 cursor-pointer opacity-80 sm:opacity-0 group-hover:opacity-100 shadow-md"
          aria-label="Next banner"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Subtle timer progress bar at bottom of banner */}
        {!isPaused && (
          <div
            key={currentIndex}
            className="absolute bottom-0 left-0 h-1 bg-[#ff5833] z-20 animate-progress origin-left"
            style={{
              animation: `slideProgress ${autoPlayInterval}ms linear forwards`,
            }}
          />
        )}
      </div>

      {/* Dots Indicator & Controls Bar */}
      <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-2">
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 shadow-sm">
          {BANNER_SLIDES.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  isActive
                    ? 'w-7 sm:w-8 h-2.5 bg-[#ff5833] shadow-xs'
                    : 'w-2.5 h-2.5 bg-white/60 hover:bg-white'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

BannerCarousel.propTypes = {
  autoPlayInterval: PropTypes.number,
  className: PropTypes.string,
};

export default BannerCarousel;
