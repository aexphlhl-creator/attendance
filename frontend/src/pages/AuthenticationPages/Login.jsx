import { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { message } from 'antd';
import { ThemeContext } from '../../context/ThemeContext';
import { loginUser } from '../../services/api';
import BrandLogo from '../../components/BrandLogo';
import QrBrandGraphic from '../../components/QrBrandGraphic';
import ThemeToggle from '../../components/ThemeToggle';

/**
 * QRollCall Login View
 * Precision implementation of Pages 5 & 7 of the Design Specification:
 * - Desktop: Split-screen architecture (5/12 Dark Navy left, 7/12 Warm Light canvas right)
 * - Mobile: Fluid single-column responsive stacking
 * - Left Banner: Signature QR vector graphic + "Attendance, redefined. Scan. Track. Engage."
 * - Right Content:
 *   * "Welcome back" heading + institutional guidance
 *   * Demo accounts 2x2 grid container (Student, Lecturer, Dept admin, Super admin)
 *   * Native accessible form inputs with "Show/Hide" password toggle
 *   * "Remember me" + "Forgot password?"
 *   * High-contrast "Sign in" action (#131926 in light, #D4FF5E in dark)
 *   * "No account? Accounts are created by your institution. How to get access" routing to /request-access
 */
const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const themeContext = useContext(ThemeContext) || {};
  const isDarkMode = themeContext.isDarkMode ?? false;
  const getInputStyle = themeContext.getInputStyle || (() => ({}));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole') || localStorage.getItem('role');
    if (token && role) {
      redirectToRole(role);
    }
  }, []);

  const redirectToRole = (role) => {
    switch (role) {
      case 'student':
        navigate('/dashboard');
        break;
      case 'lecturer':
        navigate('/lecturer-dashboard');
        break;
      case 'department_admin':
      case 'admin':
      case 'super_admin':
        navigate('/super-admin');
        break;
      default:
        navigate('/dashboard');
        break;
    }
  };

  // Standard Login Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      message.error('Please enter both your email and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await loginUser({ email: email.trim().toLowerCase(), password });

      if (res && res.success) {
        message.success('Signed in successfully.');
        const userRole = res.user?.role || localStorage.getItem('userRole');
        redirectToRole(userRole);
      } else {
        message.error(res?.message || 'Invalid email or password.');
      }
    } catch (err) {
      console.error('Login error:', err);
      const errMsg = err.response?.data?.message || err.message || 'Login failed. Please verify your credentials.';
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex justify-center font-sans relative overflow-x-hidden"
      style={{
        backgroundColor: isDarkMode ? '#18191c' : '#f9f9f3',
        color: isDarkMode ? '#FFFFFF' : '#2c2c2c',
      }}
    >
      {/* Background split for ultra-wide displays beyond max-w-7xl */}
      <div
        className="hidden md:block absolute inset-y-0 left-0 w-1/2 pointer-events-none"
        style={{
          backgroundColor: isDarkMode ? '#18191c' : '#f3f2ea',
        }}
      />
      <div
        className="hidden md:block absolute inset-y-0 right-0 w-1/2 pointer-events-none"
        style={{
          backgroundColor: isDarkMode ? '#18191c' : '#f9f9f3',
        }}
      />

      {/* Main Centered Composition Container */}
      <div className="relative z-10 w-full max-w-6xl xl:max-w-7xl min-h-screen flex flex-col md:flex-row">
        {/* ============================================================== */}
        {/* 1. LEFT COLUMN: ROBUSTA BRAND BANNER                           */}
        {/* ============================================================== */}
        <div
          className="hidden md:flex md:w-1/2 flex-col justify-between p-8 lg:p-12 xl:p-16 relative overflow-hidden select-none shrink-0 border-r"
          style={{
            backgroundColor: isDarkMode ? '#18191c' : '#f3f2ea',
            borderColor: isDarkMode ? '#272932' : '#e6e5dc',
            color: isDarkMode ? '#FFFFFF' : '#2c2c2c',
          }}
        >
          {/* Subtle geometric dot grid */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: isDarkMode
                ? 'radial-gradient(#C6F36B 1px, transparent 1px), radial-gradient(#C6F36B 1px, #18191c 1px)'
                : 'radial-gradient(#ff5833 1px, transparent 1px), radial-gradient(#ff5833 1px, #f3f2ea 1px)',
              backgroundSize: '36px 36px',
              backgroundPosition: '0 0, 18px 18px',
            }}
          />

          <div className="w-full max-w-md lg:max-w-lg flex flex-col justify-between h-full ml-auto md:pr-4 lg:pr-8 relative z-10">
            {/* Top: Brand Logo */}
            <div>
              <BrandLogo size="lg" theme={isDarkMode ? 'dark' : 'light'} clickable={true} />
            </div>

            {/* Center: The Whole "Attendance, redefined" Signature Piece */}
            <div className="my-auto py-8 flex flex-col items-start space-y-7">
              <QrBrandGraphic size={280} theme={isDarkMode ? 'dark' : 'light'} className="w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72" />

              <div className="space-y-2.5 text-left w-full">
                <h2
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12]"
                  style={{ color: isDarkMode ? '#FFFFFF' : '#2c2c2c' }}
                >
                  Điểm danh thông minh & chuẩn xác
                </h2>
                <p
                  className="text-sm sm:text-base font-medium tracking-wide"
                  style={{ color: isDarkMode ? '#94A3B8' : '#555555' }}
                >
                  Quét mã · Theo dõi · Tương tác trực tiếp
                </p>

                {/* Substantive Institutional Pillars */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <span
                    className="text-[11px] font-mono px-2.5 py-1 rounded-md border"
                    style={{
                      backgroundColor: isDarkMode ? '#131926' : '#FFFFFF',
                      borderColor: isDarkMode ? '#334155' : '#e2e1d8',
                      color: isDarkMode ? '#CBD5E1' : '#2c2c2c',
                    }}
                  >
                    Mã QR động xoay liên tục
                  </span>
                  <span
                    className="text-[11px] font-mono px-2.5 py-1 rounded-md border"
                    style={{
                      backgroundColor: isDarkMode ? '#131926' : '#FFFFFF',
                      borderColor: isDarkMode ? '#334155' : '#e2e1d8',
                      color: isDarkMode ? '#CBD5E1' : '#2c2c2c',
                    }}
                  >
                    Khóa phiên theo thiết bị
                  </span>
                  <span
                    className="text-[11px] font-mono px-2.5 py-1 rounded-md border"
                    style={{
                      backgroundColor: isDarkMode ? '#131926' : '#FFFFFF',
                      borderColor: isDarkMode ? '#334155' : '#e2e1d8',
                      color: isDarkMode ? '#CBD5E1' : '#2c2c2c',
                    }}
                  >
                    Cập nhật thời gian thực
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom: Copyright */}
            <div className="text-xs text-slate-500 font-mono">
              © {new Date().getFullYear()} Robusta · Hệ thống Quản lý & Điểm danh
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. RIGHT COLUMN: WARM CANVAS LOGIN FORM (Pages 5 & 7 Spec)     */}
        {/* ============================================================== */}
        <div
          className="w-full md:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 overflow-y-auto bg-canvas-dots"
          style={{
            color: isDarkMode ? '#FFFFFF' : '#0F172A',
          }}
        >
          {/* Mobile Header with Theme Toggle */}
          <div className="flex items-center justify-between pb-6 md:pb-0">
            <div className="md:hidden">
              <BrandLogo size="md" clickable={true} />
            </div>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </div>

          {/* Form Container */}
          <div className="w-full max-w-md lg:max-w-lg mx-auto md:mx-0 md:pl-4 lg:pl-8 my-auto py-6 space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                Chào mừng trở lại!
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Đăng nhập để điểm danh và quản lý buổi học của bạn.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Address */}
              <div>
                <label
                  htmlFor="emailInput"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: isDarkMode ? '#CBD5E1' : '#334155' }}
                >
                  Địa chỉ email
                </label>
                <input
                  id="emailInput"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email của bạn (vd: student@demo.ac.ke)"
                  className="w-full text-xs sm:text-sm h-10 px-3.5 rounded-md border font-medium focus:outline-hidden transition-colors"
                  style={getInputStyle()}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="passwordInput"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: isDarkMode ? '#CBD5E1' : '#334155' }}
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="passwordInput"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="w-full text-xs sm:text-sm h-10 pl-3.5 pr-14 rounded-md border font-medium focus:outline-hidden transition-colors"
                    style={getInputStyle()}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer select-none"
                  >
                    {showPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password Row */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-xs cursor-pointer accent-[#ff5833]"
                  />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Ghi nhớ đăng nhập
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => navigate('/auth/reset-password')}
                  className="text-xs font-semibold hover:underline cursor-pointer text-[#ff5833] hover:text-[#de3400]"
                >
                  Quên mật khẩu?
                </button>
              </div>

              {/* Primary Sign In Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-md font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-xs flex items-center justify-center hover:bg-[#de3400]"
                  style={{
                    backgroundColor: '#ff5833',
                    color: '#FFFFFF',
                  }}
                >
                  {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                </button>
              </div>
            </form>

            {/* Institutional Access Notice Footer (Page 5 Spec) */}
            <div className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Chưa có tài khoản? Tài khoản được cấp bởi trung tâm đào tạo.{' '}
              <button
                type="button"
                onClick={() => navigate('/request-access')}
                className="font-semibold underline cursor-pointer text-[#ff5833] hover:text-[#de3400]"
              >
                Yêu cầu cấp tài khoản
              </button>
            </div>
          </div>

          {/* Mobile-only bottom copyright */}
          <div className="md:hidden pt-8 text-center text-xs text-slate-500 font-mono">
            © {new Date().getFullYear()} Robusta
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
