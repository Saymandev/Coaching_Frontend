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

// Keep each destination in one group so sidebar and command search stay aligned.
export const navigationItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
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
      { name: 'Batches', href: '/admin/batches', icon: TableProperties },
      { name: 'Courses', href: '/admin/courses', icon: BookOpen },
      { name: 'Academic routine', href: '/admin/academic-routine', icon: CalendarDays },
      { name: 'Content library', href: '/admin/content', icon: Layers },
      { name: 'Live classes', href: '/admin/live-classes', icon: Video },
      { name: 'Assignments', href: '/admin/assignments', icon: ClipboardList },
    ],
  },
  {
    name: 'Exams & results',
    items: [
      { name: 'Exams', href: '/admin/exams', icon: FileText },
      { name: 'Question bank', href: '/admin/question-bank', icon: Database },
      { name: 'OMR scan', href: '/admin/offline-exams', icon: Printer },
      { name: 'Results', href: '/admin/results', icon: BarChart3 },
    ],
  },
  {
    name: 'Finance',
    items: [
      { name: 'Payments', href: '/admin/payments', icon: CreditCard },
      { name: 'Outstanding fees', href: '/admin/overdue-payments', icon: Wallet },
      { name: 'Coupons', href: '/admin/payments/coupons', icon: Layers },
      { name: 'Financial reports', href: '/admin/reports', icon: ClipboardList },
    ],
  },
  {
    name: 'Student follow-up',
    items: [
      { name: 'Missed exams', href: '/admin/missed-exams', icon: CalendarX },
      { name: 'Student follow-ups', href: '/admin/student-follow-ups', icon: PhoneCall },
      { name: 'Inactive students', href: '/admin/inactive-students', icon: UserMinus },
      { name: 'Restricted students', href: '/admin/restricted-students', icon: ShieldAlert },
      { name: 'Device recovery', href: '/admin/device-recovery', icon: Smartphone },
    ],
  },
  {
    name: 'Reports & rankings',
    items: [
      { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
      { name: 'Academic performance', href: '/admin/academic-performance', icon: BarChart3 },
      { name: 'Student performance', href: '/admin/student-performance', icon: Activity },
      { name: 'Academic rank', href: '/admin/academic-leaderboard', icon: Trophy },
      { name: 'XP leaderboard', href: '/admin/gamification', icon: Gamepad2 },
    ],
  },
  {
    name: 'Communication',
    items: [
      { name: 'Notifications', href: '/admin/notifications', icon: Bell },
      { name: 'SMS outbox', href: '/admin/sms', icon: MessageSquare },
      { name: 'Chat', href: '/admin/chat', icon: MessageSquare },
      { name: 'Messenger inbox', href: '/admin/messenger', icon: MessageSquare },
      { name: 'Student questions', href: '/admin/doubts', icon: Bell },
    ],
  },
  {
    name: 'Website & promotion',
    items: [
      { name: 'Landing page', href: '/admin/landing', icon: Layers },
      { name: 'Branding', href: '/admin/branding', icon: Layers },
      { name: 'Promotion', href: '/admin/promotion', icon: Gift },
      { name: 'Reviews', href: '/admin/reviews', icon: MessageSquareHeart },
    ],
  },
  {
    name: 'Administration',
    items: [
      { name: 'Users', href: '/admin/users', icon: ShieldCheck },
      { name: 'Active sessions', href: '/admin/sessions', icon: Activity },
      { name: 'Audit logs', href: '/admin/audit-logs', icon: ShieldAlert },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];
