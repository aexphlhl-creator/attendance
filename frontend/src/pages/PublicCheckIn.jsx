import { useState, useEffect, useRef, useContext, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import QrScanner from 'qr-scanner';
import axios from 'axios';
import { ThemeContext } from '../context/ThemeContext';
import { API_URL } from '../services/api';
import BrandLogo from '../components/BrandLogo';
import ThemeToggle from '../components/ThemeToggle';

/**
 * Public Student Check-In Page (/checkin)
 * - Does NOT require student login.
 * - Step 1: Student MUST scan the classroom QR code (or enter the 6-character backup PIN)
 *   before the course and student roster are revealed.
 * - Step 2: Select course (if multiple) & tick own name -> Confirm check-in.
 */
const PublicCheckIn = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isDarkMode, getCardStyle, getSubtleStyle, getInputStyle } = useContext(ThemeContext);

  const initialSessionId = searchParams.get('session') || '';

  // Verification / Gate state
  const [verifiedSession, setVerifiedSession] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [allStudents, setAllStudents] = useState([]);
  const [alreadyCheckedInIds, setAlreadyCheckedInIds] = useState([]);

  const [manualPin, setManualPin] = useState('');
  const [verifying, setVerifying] = useState(Boolean(initialSessionId));
  const [scannerError, setScannerError] = useState('');

  // Form selection state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);

  const videoRef = useRef(null);
  const scannerRef = useRef(null);

  const verifySession = useCallback(async ({ sessionId, pin }) => {
    try {
      setVerifying(true);
      setErrorMsg('');
      const res = await axios.get(`${API_URL}/public-checkin/verify`, {
        params: sessionId ? { sessionId } : { pin },
      });

      if (res.data?.success && res.data.session) {
        setVerifiedSession(res.data.session);
        const loadedCourses = res.data.courses || [];
        setCourses(loadedCourses);
        setAllStudents(res.data.students || []);
        setAlreadyCheckedInIds(res.data.alreadyCheckedInIds || []);
        if (loadedCourses.length > 0) {
          setSelectedCourseId(loadedCourses[0].id);
        }
      } else {
        setErrorMsg(res.data?.message || 'Mã điểm danh không hợp lệ.');
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Không tìm thấy buổi điểm danh đang mở. Vui lòng thử lại.'
      );
    } finally {
      setVerifying(false);
    }
  }, []);

  // Auto-verify if ?session=... is present in URL (e.g., scanned with phone camera)
  useEffect(() => {
    if (initialSessionId) {
      verifySession({ sessionId: initialSessionId });
    }
  }, [initialSessionId, verifySession]);

  // Camera QR Scanner effect (active when not yet verified and not on success screen)
  useEffect(() => {
    if (verifiedSession || successData || initialSessionId) {
      if (scannerRef.current) {
        scannerRef.current.destroy();
        scannerRef.current = null;
      }
      return;
    }

    let mounted = true;
    const startCam = async () => {
      if (!videoRef.current) return;
      try {
        setScannerError('');
        const qr = new QrScanner(
          videoRef.current,
          (result) => {
            const raw = typeof result === 'object' ? result.data : result;
            if (!raw || !mounted) return;

            let parsedSession = '';
            try {
              if (raw.includes('session=')) {
                const urlObj = new URL(raw);
                parsedSession = urlObj.searchParams.get('session') || '';
              }
            } catch {
              // ignore non-URL
            }

            if (parsedSession) {
              verifySession({ sessionId: parsedSession });
            } else if (/^[A-Za-z0-9]{4,8}$/.test(raw.trim())) {
              verifySession({ pin: raw.trim().toUpperCase() });
            }
          },
          { returnDetailedScanResult: true, maxScansPerSecond: 4 }
        );
        scannerRef.current = qr;
        await qr.start();
      } catch {
        if (mounted) {
          setScannerError(
            'Thiết bị chưa cấp quyền hoặc không có Camera. Vui lòng nhập mã PIN 6 ký tự trên màn hình lớp học.'
          );
        }
      }
    };

    startCam();
    return () => {
      mounted = false;
      if (scannerRef.current) {
        scannerRef.current.destroy();
        scannerRef.current = null;
      }
    };
  }, [verifiedSession, successData, initialSessionId, verifySession]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (!manualPin.trim()) return;
    verifySession({ pin: manualPin.trim().toUpperCase() });
  };

  // Filter students by selected course (if multiple) and search query
  const visibleStudents = allStudents.filter((st) => {
    const matchesCourse =
      !selectedCourseId || !st.courseId || String(st.courseId) === String(selectedCourseId);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || st.fullName.toLowerCase().includes(q) || st.regNo.toLowerCase().includes(q);
    return matchesCourse && matchesSearch;
  });

  const handleSubmitCheckIn = async (e) => {
    e.preventDefault();
    if (!selectedStudentId) {
      setErrorMsg('Vui lòng tích chọn tên của bạn trong danh sách.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await axios.post(`${API_URL}/public-checkin/submit`, {
        studentId: selectedStudentId,
        courseId: selectedCourseId || undefined,
        sessionId: verifiedSession.id,
      });

      if (res.data?.success) {
        setSuccessData(res.data);
        setAlreadyCheckedInIds((prev) =>
          prev.includes(selectedStudentId) ? prev : [...prev, selectedStudentId]
        );
      } else {
        setErrorMsg(res.data?.message || 'Điểm danh không thành công.');
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Không thể ghi nhận điểm danh. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col transition-colors"
      style={{
        backgroundColor: isDarkMode ? '#18191c' : '#f9f9f3',
        color: isDarkMode ? '#FFFFFF' : '#2c2c2c',
      }}
    >
      {/* Top Bar */}
      <header
        className="w-full border-b px-4 sm:px-8 h-16 flex items-center justify-between"
        style={{
          backgroundColor: isDarkMode ? '#18191c' : '#f9f9f3',
          borderColor: isDarkMode ? '#35363e' : '#ecece6',
        }}
      >
        <BrandLogo size="md" clickable={true} />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-9 px-3.5 rounded-md border text-xs font-semibold cursor-pointer transition-colors"
            style={getSubtleStyle()}
          >
            Trang chủ
          </button>
          <button
            type="button"
            onClick={() => navigate('/auth/login')}
            className="h-9 px-4 rounded-md text-xs font-bold cursor-pointer transition-colors"
            style={{ backgroundColor: '#ff5833', color: '#ffffff' }}
          >
            Đăng nhập
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8">
        {successData ? (
          /* SCREEN 3: SUCCESS CONFIRMATION */
          <div className="rounded-xl border p-8 text-center space-y-5" style={getCardStyle()}>
            <div className="w-16 h-16 rounded-full bg-[#D4FF5E] text-[#131926] mx-auto flex items-center justify-center">
              <svg className="w-8 h-8 stroke-[3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                {successData.alreadyCheckedIn ? 'Bạn đã điểm danh rồi!' : 'Điểm danh thành công!'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {successData.studentName} {successData.regNo ? `(${successData.regNo})` : ''}
              </p>
            </div>

            <div className="rounded-lg border p-4 text-left space-y-2 text-xs" style={getSubtleStyle()}>
              <div className="flex justify-between">
                <span className="text-slate-500">Buổi học / Môn học:</span>
                <span className="font-semibold">
                  {successData.unitCode ? `${successData.unitCode} - ` : ''}
                  {successData.unitName || verifiedSession?.unitName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Trạng thái:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {successData.status === 'Late' ? 'Đi muộn' : 'Có mặt'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Thời gian ghi nhận:</span>
                <span className="font-mono font-semibold">
                  {successData.checkedInAt
                    ? new Date(successData.checkedInAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
                    : '--:--'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSuccessData(null);
                  setSelectedStudentId('');
                }}
                className="h-10 px-5 rounded-md border text-xs font-semibold cursor-pointer"
                style={getSubtleStyle()}
              >
                Điểm danh học viên khác
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="h-10 px-5 rounded-md text-xs font-bold cursor-pointer"
                style={{ backgroundColor: '#ff5833', color: '#ffffff' }}
              >
                Về trang chủ
              </button>
            </div>
          </div>
        ) : !verifiedSession ? (
          /* SCREEN 1: REQUIRED QR SCAN OR 6-CHAR PIN GATE */
          <div className="rounded-xl border p-6 space-y-5" style={getCardStyle()}>
            <div className="border-b pb-4" style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}>
              <h1 className="text-xl font-bold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                Quét mã QR để điểm danh
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Vui lòng quét mã QR trên màn hình lớp học (hoặc nhập mã PIN 6 ký tự) để mở danh sách học viên.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-medium text-center">
                {errorMsg}
              </div>
            )}

            {/* Camera Viewport */}
            <div className="rounded-lg border p-5 bg-[#131926] text-white flex flex-col items-center space-y-3">
              {verifying ? (
                <p className="text-xs text-slate-300 py-8">Đang xác thực mã buổi học...</p>
              ) : scannerError ? (
                <p className="text-xs text-amber-300 text-center py-4 max-w-sm">{scannerError}</p>
              ) : (
                <>
                  <div className="relative w-60 h-60 rounded-md overflow-hidden bg-black border border-slate-700">
                    <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
                    <div className="absolute inset-3 pointer-events-none flex flex-col justify-between">
                      <div className="flex justify-between">
                        <div className="w-5 h-5 border-t-2 border-l-2 border-[#D4FF5E] rounded-tl-xs" />
                        <div className="w-5 h-5 border-t-2 border-r-2 border-[#D4FF5E] rounded-tr-xs" />
                      </div>
                      <div className="w-full h-0.5 bg-[#D4FF5E]/80 animate-pulse" />
                      <div className="flex justify-between">
                        <div className="w-5 h-5 border-b-2 border-l-2 border-[#D4FF5E] rounded-bl-xs" />
                        <div className="w-5 h-5 border-b-2 border-r-2 border-[#D4FF5E] rounded-br-xs" />
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 text-center">
                    Hướng camera vào mã QR đang trình chiếu trên lớp
                  </p>
                </>
              )}
            </div>

            {/* Backup Manual 6-char PIN */}
            <form onSubmit={handlePinSubmit} className="pt-2 border-t space-y-3" style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}>
              <label className="block text-xs font-semibold text-center text-slate-500 dark:text-slate-400">
                Hoặc nhập mã PIN 6 ký tự hiển thị bên dưới mã QR:
              </label>
              <div className="flex items-center gap-2 max-w-sm mx-auto">
                <input
                  type="text"
                  maxLength={8}
                  value={manualPin}
                  onChange={(e) => setManualPin(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: A1B2C3"
                  className="flex-1 h-10 px-3 rounded-md border text-center font-mono text-sm font-bold tracking-widest uppercase"
                  style={getInputStyle()}
                />
                <button
                  type="submit"
                  disabled={verifying || !manualPin.trim()}
                  className="h-10 px-5 rounded-md font-bold text-xs cursor-pointer disabled:opacity-45"
                  style={{ backgroundColor: '#ff5833', color: '#ffffff' }}
                >
                  {verifying ? 'Đang kiểm tra...' : 'Mở lớp'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* SCREEN 2: UNLOCKED COURSE & STUDENT ROSTER SELECTION */
          <form onSubmit={handleSubmitCheckIn} className="rounded-xl border p-6 space-y-5" style={getCardStyle()}>
            <div className="flex items-start justify-between gap-3 border-b pb-4" style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}>
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Đã xác thực buổi học</span>
                </div>
                <h1 className="text-xl font-bold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                  {verifiedSession.unitCode ? `${verifiedSession.unitCode}: ` : ''}
                  {verifiedSession.unitName}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {verifiedSession.venue} · Tích chọn tên của bạn bên dưới để điểm danh.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setVerifiedSession(null);
                  setManualPin('');
                  setErrorMsg('');
                  navigate('/checkin', { replace: true });
                }}
                className="h-8 px-3 rounded-md border text-xs font-medium cursor-pointer shrink-0"
                style={getSubtleStyle()}
              >
                Quét mã khác
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {/* Course selector (if course list > 1, or locked display) */}
            {courses.length > 0 && (
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: isDarkMode ? '#CBD5E1' : '#334155' }}>
                  Khóa học
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value);
                    setSelectedStudentId('');
                  }}
                  className="w-full h-10 px-3 rounded-md border text-xs sm:text-sm font-medium cursor-pointer"
                  style={getInputStyle()}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code ? `[${c.code}] ` : ''}{c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Student Roster List */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold" style={{ color: isDarkMode ? '#CBD5E1' : '#334155' }}>
                Tích chọn tên của bạn ({visibleStudents.length} học viên) <span className="text-rose-500">*</span>
              </label>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh theo họ tên hoặc mã học viên..."
                className="w-full h-9 px-3 rounded-md border text-xs"
                style={getInputStyle()}
              />

              <div
                className="max-h-72 overflow-y-auto rounded-lg border divide-y"
                style={{ borderColor: isDarkMode ? '#1E293B' : '#E2E8F0' }}
              >
                {visibleStudents.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Không có học viên nào trong lớp học này.
                  </div>
                ) : (
                  visibleStudents.map((st) => {
                    const isDone = alreadyCheckedInIds.includes(st.id);
                    const isSelected = selectedStudentId === st.id;
                    return (
                      <label
                        key={st.id}
                        className={`flex items-center justify-between px-3.5 py-2.5 cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#ff5833]/10' : 'hover:bg-slate-500/5'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={isDone}
                            onChange={() => setSelectedStudentId(isSelected ? '' : st.id)}
                            className="w-4 h-4 rounded-xs accent-[#ff5833] cursor-pointer"
                          />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold truncate" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                              {st.fullName}
                            </p>
                            {st.regNo && (
                              <p className="text-[11px] font-mono text-slate-500">{st.regNo}</p>
                            )}
                          </div>
                        </div>

                        {isDone && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                            Đã điểm danh
                          </span>
                        )}
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedStudentId}
              className="w-full h-11 rounded-md font-bold text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#ff5833', color: '#ffffff' }}
            >
              {submitting ? 'Đang ghi nhận...' : 'Xác nhận điểm danh'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
};

export default PublicCheckIn;
