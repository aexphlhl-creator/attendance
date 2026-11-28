import { Outlet } from 'react-router-dom';
import AppShell from '../../components/Layout/AppShell';

/**
 * QRollCall Super Admin Fluid AppShell Layout
 * Strict compliance with AGENTS.md & UI_DESIGN_RULES.md:
 * - h-14 header bar with clean flat text links flush with bottom border (border-b-2 on active)
 * - Zero heavy floating vertical sidebars: uses universal top navigation AppShell
 * - Theme-aware background, surface, and text bindings
 * - Full system-wide scope
 */
const SuperAdminLayout = () => {
  const navLinks = [
    {
      label: 'Tổng quan',
      to: '/super-admin',
      aliases: ['/super-admin', '/admin', '/admin/dashboard']
    },
    {
      label: 'Học viên',
      to: '/admin/students',
      aliases: ['/admin/students', '/admin/manage-students']
    },
    {
      label: 'Giảng viên',
      to: '/admin/lecturers',
      aliases: ['/admin/lecturers', '/admin/manage-lecturers']
    },
    {
      label: 'Khóa học',
      to: '/admin/courses',
      aliases: ['/admin/courses', '/admin/manage-courses', '/super-admin/courses']
    },
    {
      label: 'Điểm danh QR',
      to: '/admin/sessions',
      aliases: ['/admin/sessions']
    },
    {
      label: 'Người dùng',
      to: '/super-admin/users',
      aliases: ['/super-admin/users']
    },
    {
      label: 'Thống kê',
      to: '/admin/analytics',
      aliases: ['/admin/analytics']
    },
    {
      label: 'Nhật ký',
      to: '/super-admin/logs',
      aliases: ['/super-admin/logs']
    }
  ];

  return (
    <AppShell role="super_admin" navLinks={navLinks}>
      <Outlet />
    </AppShell>
  );
};

export default SuperAdminLayout;
