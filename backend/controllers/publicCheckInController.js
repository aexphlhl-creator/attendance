const mongoose = require('mongoose');
const Course = require('../models/Course');
const Unit = require('../models/Unit');
const User = require('../models/User');
const Session = require('../models/Session');
const Attendance = require('../models/Attendance');

/**
 * GET /api/public-checkin/courses
 * Returns all courses and any currently LIVE sessions (no auth required)
 */
exports.getPublicCoursesAndSessions = async (req, res) => {
  try {
    const [courses, liveSessions] = await Promise.all([
      Course.find().select('name code units').populate('units', 'name code').lean(),
      Session.find({ ended: false, status: 'LIVE' })
        .populate('unit', 'name code course courses')
        .sort({ startTime: -1 })
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      courses: courses.map((c) => ({
        id: c._id,
        name: c.name,
        code: c.code,
        units: c.units || [],
      })),
      liveSessions: liveSessions.map((s) => ({
        id: s._id,
        unitId: s.unit?._id,
        unitCode: s.unit?.code || '',
        unitName: s.unit?.name || '',
        courseId: s.unit?.course || (s.unit?.courses && s.unit.courses[0]) || null,
        venue: s.venue || 'Phòng học',
        startTime: s.startTime,
      })),
    });
  } catch (error) {
    console.error('Error fetching public courses:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách khóa học.',
      error: error.message,
    });
  }
};

/**
 * GET /api/public-checkin/verify?sessionId=...&pin=...
 * Verifies a live session via scanned QR (sessionId) or 6-char manual PIN
 * and returns the session's course(s), enrolled students, and checked-in IDs.
 */
exports.verifySessionForCheckIn = async (req, res) => {
  try {
    const { sessionId, pin } = req.query;

    let session = null;
    if (sessionId && mongoose.isValidObjectId(sessionId)) {
      session = await Session.findById(sessionId).populate('unit', 'name code course courses').lean();
    } else if (pin && pin.trim().length >= 4) {
      session = await Session.findOne({
        manual_pin: pin.trim().toUpperCase(),
        ended: false,
        status: 'LIVE',
      })
        .populate('unit', 'name code course courses')
        .sort({ startTime: -1 })
        .lean();
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy buổi điểm danh hợp lệ. Vui lòng quét lại mã QR hoặc kiểm tra mã PIN.',
      });
    }

    if (session.ended || session.status === 'ENDED') {
      return res.status(400).json({
        success: false,
        message: 'Buổi điểm danh này đã kết thúc.',
      });
    }

    // Resolve associated courses for this unit
    const courseIds = [];
    if (session.unit?.course) courseIds.push(session.unit.course);
    if (Array.isArray(session.unit?.courses)) {
      session.unit.courses.forEach((cid) => {
        if (cid && !courseIds.some((x) => String(x) === String(cid))) {
          courseIds.push(cid);
        }
      });
    }

    const courses = await Course.find(
      courseIds.length > 0 ? { _id: { $in: courseIds } } : {}
    )
      .select('_id name code')
      .lean();

    const studentFilter = {
      role: 'student',
      isActive: { $ne: false },
    };
    if (courseIds.length > 0) {
      studentFilter.$or = [
        { course: { $in: courseIds } },
        { enrolledUnits: session.unit?._id },
      ];
    }

    const [students, records] = await Promise.all([
      User.find(studentFilter)
        .select('_id firstName lastName regNo email course')
        .sort({ firstName: 1, lastName: 1 })
        .lean(),
      Attendance.find({
        session: session._id,
        status: { $in: ['Present', 'Late', 'PRESENT', 'LATE'] },
      })
        .select('student')
        .lean(),
    ]);

    const alreadyCheckedInIds = records.map((r) => String(r.student));

    res.status(200).json({
      success: true,
      session: {
        id: String(session._id),
        unitId: session.unit?._id ? String(session.unit._id) : null,
        unitCode: session.unit?.code || '',
        unitName: session.unit?.name || '',
        venue: session.venue || 'Phòng học',
        startTime: session.startTime,
      },
      courses: courses.map((c) => ({
        id: String(c._id),
        name: c.name,
        code: c.code,
      })),
      students: students.map((s) => ({
        id: String(s._id),
        fullName: `${s.firstName || ''} ${s.lastName || ''}`.trim() || s.email,
        regNo: s.regNo || '',
        courseId: s.course ? String(s.course) : null,
      })),
      alreadyCheckedInIds,
    });
  } catch (error) {
    console.error('Error verifying public check-in session:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi xác thực mã điểm danh.',
      error: error.message,
    });
  }
};

/**
 * GET /api/public-checkin/course/:courseId/students
 * Returns students enrolled in the course and already-checked-in student IDs for the active session
 */
exports.getCourseStudentsForCheckIn = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { sessionId } = req.query;

    if (!courseId || !mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ success: false, message: 'Mã khóa học không hợp lệ.' });
    }

    const [students, courseUnits] = await Promise.all([
      User.find({
        role: 'student',
        course: courseId,
        isActive: { $ne: false },
      })
        .select('_id firstName lastName regNo email')
        .sort({ firstName: 1, lastName: 1 })
        .lean(),
      Unit.find({
        $or: [{ course: courseId }, { courses: courseId }],
      })
        .select('_id name code')
        .lean(),
    ]);

    const unitIds = courseUnits.map((u) => u._id);

    let activeSession = null;
    if (sessionId && mongoose.isValidObjectId(sessionId)) {
      activeSession = await Session.findById(sessionId).populate('unit', 'name code').lean();
    }
    if (!activeSession && unitIds.length > 0) {
      activeSession = await Session.findOne({
        unit: { $in: unitIds },
        ended: false,
        status: 'LIVE',
      })
        .populate('unit', 'name code')
        .sort({ startTime: -1 })
        .lean();
    }

    let alreadyCheckedInIds = [];
    if (activeSession) {
      const records = await Attendance.find({
        session: activeSession._id,
        status: { $in: ['Present', 'Late', 'PRESENT', 'LATE'] },
      })
        .select('student')
        .lean();
      alreadyCheckedInIds = records.map((r) => String(r.student));
    }

    res.status(200).json({
      success: true,
      students: students.map((s) => ({
        id: String(s._id),
        fullName: `${s.firstName || ''} ${s.lastName || ''}`.trim() || s.email,
        regNo: s.regNo || '',
      })),
      activeSession: activeSession
        ? {
            id: String(activeSession._id),
            unitId: activeSession.unit?._id ? String(activeSession.unit._id) : null,
            unitCode: activeSession.unit?.code || '',
            unitName: activeSession.unit?.name || '',
            venue: activeSession.venue || 'Phòng học',
            startTime: activeSession.startTime,
            ended: Boolean(activeSession.ended || activeSession.status === 'ENDED'),
          }
        : null,
      alreadyCheckedInIds,
    });
  } catch (error) {
    console.error('Error fetching course students for check-in:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách học viên.',
      error: error.message,
    });
  }
};

/**
 * POST /api/public-checkin/submit
 * Records attendance for a selected student in a course/session without requiring login
 */
exports.submitPublicCheckIn = async (req, res) => {
  try {
    const { studentId, courseId, sessionId } = req.body;

    if (!studentId || !mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn tên của bạn.' });
    }

    const student = await User.findOne({ _id: studentId, role: 'student' }).lean();
    if (!student) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy học viên.' });
    }

    let session = null;
    if (sessionId && mongoose.isValidObjectId(sessionId)) {
      session = await Session.findById(sessionId).populate('unit', 'name code');
    }

    const targetCourseId = courseId || student.course;
    if (!session && targetCourseId && mongoose.isValidObjectId(targetCourseId)) {
      const units = await Unit.find({
        $or: [{ course: targetCourseId }, { courses: targetCourseId }],
      })
        .select('_id')
        .lean();
      const unitIds = units.map((u) => u._id);

      if (unitIds.length > 0) {
        session = await Session.findOne({
          unit: { $in: unitIds },
          ended: false,
          status: 'LIVE',
        })
          .populate('unit', 'name code')
          .sort({ startTime: -1 });
      }
    }

    if (!session) {
      return res.status(400).json({
        success: false,
        message: 'Khóa học này hiện chưa mở buổi điểm danh trực tiếp. Vui lòng liên hệ Quản trị viên để mở buổi học.',
      });
    }

    if (session.ended || session.status === 'ENDED') {
      return res.status(400).json({
        success: false,
        message: 'Buổi điểm danh này đã kết thúc.',
      });
    }

    // Prevent duplicate check-in in the same session
    const existing = await Attendance.findOne({
      session: session._id,
      student: student._id,
      status: { $in: ['Present', 'Late', 'PRESENT', 'LATE'] },
    });

    if (existing) {
      return res.status(200).json({
        success: true,
        alreadyCheckedIn: true,
        message: 'Bạn đã điểm danh trong buổi học này rồi!',
        studentName: `${student.firstName || ''} ${student.lastName || ''}`.trim(),
        regNo: student.regNo || '',
        checkedInAt: existing.attendedAt || existing.timestamp,
        status: existing.status,
      });
    }

    const now = new Date();
    const graceMinutes = session.grace_minutes ?? 15;
    const graceDeadline = new Date(new Date(session.startTime).getTime() + graceMinutes * 60 * 1000);
    const attendanceStatus = now > graceDeadline ? 'Late' : 'Present';

    const attendance = await Attendance.create({
      session: session._id,
      student: student._id,
      timestamp: now,
      attendedAt: now,
      status: attendanceStatus,
      check_in_method: 'QR_SCAN',
      ipAddress: req.ip || 'public-portal',
      browserInfo: req.headers['user-agent'] || 'web-portal',
    });

    // Sync session attendees array
    const alreadyInArray = (session.attendees || []).some(
      (a) => String(a.student) === String(student._id)
    );
    if (!alreadyInArray) {
      session.attendees.push({
        student: student._id,
        attendedAt: now,
        checkInMethod: 'QR_SCAN',
      });
      await session.save();
    }

    res.status(201).json({
      success: true,
      message: 'Điểm danh thành công!',
      studentName: `${student.firstName || ''} ${student.lastName || ''}`.trim(),
      regNo: student.regNo || '',
      unitCode: session.unit?.code || '',
      unitName: session.unit?.name || '',
      checkedInAt: attendance.attendedAt,
      status: attendanceStatus,
    });
  } catch (error) {
    console.error('Error submitting public check-in:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi điểm danh.',
      error: error.message,
    });
  }
};
