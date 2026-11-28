import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import AppShell from '../components/Layout/AppShell';

/**
 * Student AppShell Layout
 */
const StudentLayout = () => {
  const navLinks = [
    {
      label: 'Hôm nay',
      to: '/student',
      aliases: ['/student', '/student-dashboard']
    },
    {
      label: 'Môn học của tôi',
      to: '/student/units',
      aliases: ['/student/units', '/student/my-units']
    },
    {
      label: 'Chuyên cần',
      to: '/student/trends',
      aliases: ['/student/trends', '/student/attendance-trends']
    }
  ];

  return (
    <AppShell role="student" navLinks={navLinks}>
      <Outlet />
    </AppShell>
  );
};

export default StudentLayout;
