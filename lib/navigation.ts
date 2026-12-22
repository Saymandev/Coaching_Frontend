import {
  LayoutDashboard,
  BarChart3,
  GraduationCap,
  UserMinus,
  CalendarX,
  PhoneCall,
  ShieldAlert,
  Smartphone,
  UsersRound,
  ShieldCheck,
  BookOpen,
  TableProperties,
  CalendarDays,
  Layers,
  Video,
  FileText,
  Database,
  Trophy,
  Activity,
  Printer,
  ClipboardList,
  Gamepad2,
  CreditCard,
  Wallet,
  MessageSquare,
  Bell,
  MessageSquareHeart,
  Gift,
  Settings,
} from 'lucide-react';

// Order groups and their items by day-to-day priority; sidebar and search share this list.
export const navigationItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  {
    name: 'Exams & results',
    items: [
      { name: 'Exams', href: '/admin/exams', icon: FileText },
      { name: 'Results', href: '/admin/results', icon: BarChart3 },
      { name: 'OMR scan', href: '/admin/offline-exams', icon: Printer },
      { name: 'Question bank', href: '/admin/question-bank', icon: Database },
    ],
  },
  {
    name: 'Students & admissions',
    items: [
      { name: 'Students', href: '/admin/students', icon: GraduationCap },
      { name: 'Enrollments', href: '/admin/enrollments', icon: ClipboardList },
      { name: 'Teachers', href: '/admin/teachers', icon: UsersRound },
    ],
  },
  {
    name: 'Academics',
    items: [
      { name: 'Academic routine', href: '/admin/academic-routine', icon: CalendarDays },
      { name: 'Batches', href: '/admin/batches', icon: TableProperties },
      { name: 'Courses', href: '/admin/courses', icon: BookOpen },
      { name: 'Live classes', href: '/admin/live-classes', icon: Video },
      { name: 'Content library', href: '/admin/content', icon: Layers },
      { name: 'Assignments', href: '/admin/assignments', icon: ClipboardList },
    ],
  },
  {
    name: 'Finance',
    items: [
      { name: 'Payments', href: '/admin/payments', icon: CreditCard },
      { name: 'Outstanding fees', href: '/admin/overdue-payments', icon: Wallet },
      { name: 'Financial reports', href: '/admin/reports', icon: ClipboardList },
      { name: 'Coupons', href: '/admin/payments/coupons', icon: Layers },
    ],
  },
  {
    name: 'Student follow-up',
    items: [
      { name: 'Student follow-ups', href: '/admin/student-follow-ups', icon: PhoneCall },
      { name: 'Missed exams', href: '/admin/missed-exams', icon: CalendarX },
      { name: 'Restricted students', href: '/admin/restricted-students', icon: ShieldAlert },
      { name: 'Inactive students', href: '/admin/inactive-students', icon: UserMinus },
      { name: 'Device recovery', href: '/admin/device-recovery', icon: Smartphone },
    ],
  },
  {
    name: 'Reports & rankings',
    items: [
      { name: 'Academic rank', href: '/admin/academic-leaderboard', icon: Trophy },
      { name: 'Academic performance', href: '/admin/academic-performance', icon: BarChart3 },
      { name: 'Student performance', href: '/admin/student-performance', icon: Activity },
      { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
      { name: 'XP leaderboard', href: '/admin/gamification', icon: Gamepad2 },
    ],
  },
  {
    name: 'Communication',
    items: [
      { name: 'Notifications', href: '/admin/notifications', icon: Bell },
      { name: 'SMS outbox', href: '/admin/sms', icon: MessageSquare },
      { name: 'Messenger inbox', href: '/admin/messenger', icon: MessageSquare },
      { name: 'Chat', href: '/admin/chat', icon: MessageSquare },
      { name: 'Student questions', href: '/admin/doubts', icon: Bell },
    ],
  },
  {
    name: 'Administration',
    items: [
      { name: 'Settings', href: '/admin/settings', icon: Settings },
      { name: 'Users', href: '/admin/users', icon: ShieldCheck },
      { name: 'Active sessions', href: '/admin/sessions', icon: Activity },
      { name: 'Audit logs', href: '/admin/audit-logs', icon: ShieldAlert },
    ],
  },
  {
    name: 'Website & promotion',
    items: [
      { name: 'Landing page', href: '/admin/landing', icon: Layers },
      { name: 'Reviews', href: '/admin/reviews', icon: MessageSquareHeart },
      { name: 'Branding', href: '/admin/branding', icon: Layers },
      { name: 'Promotion', href: '/admin/promotion', icon: Gift },
    ],
  },
];
