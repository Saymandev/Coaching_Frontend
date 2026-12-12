import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  UsersRound, 
  Layers, 
  CreditCard, 
  ShieldCheck,
  ClipboardList, 
  FileText, 
  Video, 
  MessageSquare, 
  Bell, 
  BarChart3, 
  Settings,
  LayoutDashboard,
  CalendarDays,
  Gamepad2,
  TableProperties,
  Activity,
  ShieldAlert,
  Printer,
  Trophy,
  Gift,
  MessageSquareHeart,
  Database
} from 'lucide-react';

export const navigationItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
 
  {
    name: 'Overview',
    items: [
      { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    ],
  },
 
  {
    name: 'People',
    items: [
      { name: 'Students', href: '/admin/students', icon: GraduationCap },
      { name: 'Teachers', href: '/admin/teachers', icon: UsersRound },
      // { name: 'Guardians', href: '/admin/guardians', icon: Users },
      { name: 'Users', href: '/admin/users', icon: ShieldCheck },
    ],
  },
  {
    name: 'Academics',
    items: [
      { name: 'Courses', href: '/admin/courses', icon: BookOpen },
      { name: 'Batches', href: '/admin/batches', icon: TableProperties },
      { name: 'Content Library', href: '/admin/content', icon: Layers },
      { name: 'Live Classes', href: '/admin/live-classes', icon: Video },
    ],
  },
  {
    name: 'Exams & results',
    items: [
      { name: 'Exams', href: '/admin/exams', icon: FileText },
      { name: 'Question Bank', href: '/admin/question-bank', icon: Database },
      { name: 'Results', href: '/admin/results', icon: BarChart3 },
      { name: 'Academic Rank', href: '/admin/academic-leaderboard', icon: Trophy },
      { name: 'OMR Scan', href: '/admin/offline-exams', icon: Printer },
      { name: 'Assignments', href: '/admin/assignments', icon: ClipboardList },
      { name: 'XP leaderboard', href: '/admin/gamification', icon: Gamepad2 },
    ],
  },
  {
    name: 'Finance',
    items: [
      { name: 'Enrollments', href: '/admin/enrollments', icon: ClipboardList },
      { name: 'Payments', href: '/admin/payments', icon: CreditCard },
      { name: 'Coupons', href: '/admin/payments/coupons', icon: Layers },
      { name: 'Financial Reports', href: '/admin/reports', icon: ClipboardList },
    ],
  },
  {
    name: 'Communication',
    items: [
      { name: 'Chat', href: '/admin/chat', icon: MessageSquare },
      { name: 'Student questions', href: '/admin/doubts', icon: Bell },
      { name: 'Notifications', href: '/admin/notifications', icon: Bell },
      { name: 'SMS outbox', href: '/admin/sms', icon: MessageSquare },
    ],
  },
  {
    name: 'Administration',
    items: [
      { name: 'Active Sessions', href: '/admin/sessions', icon: Activity },
      { name: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldAlert },
      { name: 'Landing Page', href: '/admin/landing', icon: Layers },
      { name: 'Reviews', href: '/admin/reviews', icon: MessageSquareHeart },
      { name: 'Promotion', href: '/admin/promotion', icon: Gift },
      { name: 'Branding', href: '/admin/branding', icon: Layers },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];
