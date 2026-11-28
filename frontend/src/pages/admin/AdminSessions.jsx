import { useState, useEffect, useCallback, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { message, Modal } from 'antd';
import { ThemeContext } from '../../context/ThemeContext';
import api, {
  getDeptCoursesApi,
  getDeptUnitsApi,
  startLiveSession,
  endLiveSession,
} from '../../services/api';

/**
 * Admin Sessions & QR Code Generator Page (/admin/sessions)
 * Allows Admin to pick any Course/Unit, launch a live attendance session,
 * project the public QR code for students, and end sessions.
 */
const AdminSessions = () => {
  const navigate = useNavigate();
  const { isDarkMode, getCardStyle, getSubtleStyle, getInputStyle } = useContext(ThemeContext);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [courses, setCourses] = useState([]);
  const [units, setUnits] = useState([]);
  const [sessions, setSessions] = useState([]);

  const [selectedUnitId, setSelectedUnitId] = useState('');
  const [venue, setVenue] = useState('Phòng học Robusta');
  const [durationMinutes, setDurationMinutes] = useState(90);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [coursesRes, unitsRes, sessionsRes] = await Promise.allSettled([
        getDeptCoursesApi(),
        getDeptUnitsApi(),
        api.get('/sessions').then((r) => r.data),
      ]);

      const loadedCourses =
        coursesRes.status === 'fulfilled'
          ? coursesRes.value?.courses || coursesRes.value || []
          : [];
      const loadedUnits =
        unitsRes.status === 'fulfilled'
          ? unitsRes.value?.units || unitsRes.value || []
          : [];
      const loadedSessions =
        sessionsRes.status === 'fulfilled'
          ? sessionsRes.value?.sessions || sessionsRes.value || []
          : [];

      setCourses(Array.isArray(loadedCourses) ? loadedCourses : []);
      setUnits(Array.isArray(loadedUnits) ? loadedUnits : []);
      setSessions(Array.isArray(loadedSessions) ? loadedSessions : []);

      if (Array.isArray(loadedUnits) && loadedUnits.length > 0 && !selectedUnitId) {
        setSelectedUnitId(loadedUnits[0]._id || loadedUnits[0].id);
      }
    } catch (err) {
      console.error('Error loading admin sessions:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedUnitId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStartSession = async (e) => {
    e.preventDefault();
    if (!selectedUnitId) {
      message.warning('Vui lòng chọn môn học / lớp học để tạo mã QR');
      return;
    }

    try {
      setStarting(true);
      const res = await startLiveSession(selectedUnitId, {
        venue,
        durationMinutes: Number(durationMinutes) || 90,
      });

      const createdId = res?.sessionId || res?.session?._id || res?.session?.id;
      message.success('Đã mở buổi học và tạo mã QR điểm danh!');
      if (createdId) {
        navigate(`/lecturer/session/${createdId}`);
      } else {
        loadData();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể mở buổi điểm danh');
    } finally {
      setStarting(false);
    }
  };

  const handleEndSession = (sessionId) => {
    Modal.confirm({
      title: 'Kết thúc buổi điểm danh?',
      content: 'Học viên sẽ không thể tiếp tục quét mã điểm danh cho buổi học này.',
      okText: 'Kết thúc',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await endLiveSession(sessionId);
          message.success('Đã kết thúc buổi điểm danh');
          loadData();
        } catch {
          message.error('Không thể kết thúc buổi điểm danh');
        }
      },
    });
  };

  const liveSessions = sessions.filter((s) => !s.ended && s.status !== 'ENDED');

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
            Điểm danh & Tạo mã QR lớp học
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Mở buổi học để tạo mã QR cho học viên quét trực tiếp tại lớp (không cần đăng nhập).
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.open('/checkin', '_blank')}
          className="h-9 px-3.5 rounded-md border text-xs font-semibold cursor-pointer"
          style={getSubtleStyle()}
        >
          Mở trang Điểm danh công khai ↗
        </button>
      </div>

      {/* Create Live Session & QR Form */}
      <form onSubmit={handleStartSession} className="rounded-lg border p-5 space-y-4" style={getCardStyle()}>
        <h2 className="text-sm font-semibold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
          Tạo buổi điểm danh mới
        </h2>

        {units.length === 0 && !loading ? (
          <div className="p-4 rounded-md border text-xs text-amber-600 dark:text-amber-300 bg-amber-500/10 border-amber-500/30">
            Chưa có môn học nào trong các khóa học. Vui lòng vào mục <strong>Khóa học</strong> để thêm ít nhất 1 môn học trước khi tạo mã QR.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Chọn Lớp / Môn học *
              </label>
              <select
                value={selectedUnitId}
                onChange={(e) => setSelectedUnitId(e.target.value)}
                className="w-full h-9 px-3 rounded-md border text-xs font-medium cursor-pointer"
                style={getInputStyle()}
              >
                {units.map((u) => {
                  const courseObj = courses.find(
                    (c) => String(c._id || c.id) === String(u.course?._id || u.course)
                  );
                  return (
                    <option key={u._id || u.id} value={u._id || u.id}>
                      {courseObj ? `[${courseObj.code}] ` : ''}
                      {u.code ? `${u.code}: ` : ''}
                      {u.name}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Phòng học / Địa điểm
              </label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full h-9 px-3 rounded-md border text-xs"
                style={getInputStyle()}
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="w-24">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Phút
                </label>
                <input
                  type="number"
                  min={15}
                  max={480}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-md border text-xs"
                  style={getInputStyle()}
                />
              </div>

              <button
                type="submit"
                disabled={starting || !selectedUnitId}
                className="flex-1 h-9 px-4 rounded-md font-semibold text-xs cursor-pointer transition-colors"
                style={{
                  backgroundColor: isDarkMode ? '#D4FF5E' : '#131926',
                  color: isDarkMode ? '#131926' : '#FFFFFF',
                }}
              >
                {starting ? 'Đang tạo...' : 'Tạo mã QR'}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Active Live Sessions List */}
      <div className="rounded-lg border p-5 space-y-4" style={getCardStyle()}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
            Buổi điểm danh đang mở ({liveSessions.length})
          </h2>
          <button
            type="button"
            onClick={loadData}
            className="h-8 px-3 rounded-md border text-xs font-medium cursor-pointer"
            style={getSubtleStyle()}
          >
            Làm mới
          </button>
        </div>

        {liveSessions.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            Hiện không có buổi điểm danh nào đang mở.
          </p>
        ) : (
          <div className="space-y-2.5">
            {liveSessions.map((s) => (
              <div
                key={s._id || s.id}
                className="rounded-md border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={getSubtleStyle()}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-semibold" style={{ color: isDarkMode ? '#FFFFFF' : '#0F172A' }}>
                      {(s.unit?.code || s.unitCode) ? `${s.unit?.code || s.unitCode}: ` : ''}
                      {s.unit?.name || s.unitName || 'Buổi học'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {s.venue || 'Phòng học'} · Đã điểm danh: {s.attendeesCount ?? s.attendees?.length ?? 0} học viên
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/lecturer/session/${s._id || s.id}`)}
                    className="h-8 px-3 rounded-md text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: isDarkMode ? '#D4FF5E' : '#131926',
                      color: isDarkMode ? '#131926' : '#FFFFFF',
                    }}
                  >
                    Mở màn hình QR
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEndSession(s._id || s.id)}
                    className="h-8 px-3 rounded-md border text-xs font-medium text-rose-500 cursor-pointer"
                    style={getSubtleStyle()}
                  >
                    Kết thúc
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSessions;
