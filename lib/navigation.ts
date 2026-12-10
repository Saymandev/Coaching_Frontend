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
    name: 'Intelligence',
    items: [
      { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
      { name: 'Financial Reports', href: '/admin/reports', icon: ClipboardList },
    ],
  },
 
  {
    name: 'STUDENT',
    items: [
      { name: 'Students', href: '/admin/students', icon: GraduationCap },
      { name: 'Teachers', href: '/admin/teachers', icon: UsersRound },
      // { name: 'Guardians', href: '/admin/guardians', icon: Users },
      { name: 'Users', href: '/admin/users', icon: ShieldCheck },
    ],
  },
  {
    name: 'Curriculum',
    items: [
      { name: 'Courses', href: '/admin/courses', icon: BookOpen },
      { name: 'Batches', href: '/admin/batches', icon: TableProperties },
      { name: 'Content Library', href: '/admin/content', icon: Layers },
    ],
  },
  {
    name: 'Evaluations',
    items: [
      { name: 'Exams', href: '/admin/exams', icon: FileText },
      { name: 'Question Bank', href: '/admin/question-bank', icon: Database },
      { name: 'Results', href: '/admin/results', icon: BarChart3 },
      { name: 'Academic Rank', href: '/admin/academic-leaderboard', icon: Trophy },
      { name: 'OMR Scan', href: '/admin/offline-exams', icon: Printer },
      { name: 'Assignments', href: '/admin/assignments', icon: ClipboardList },
    ],
  },
  {
    name: 'Operations',
    items: [
      { name: 'Enrollments', href: '/admin/enrollments', icon: ClipboardList },
      { name: 'Payments', href: '/admin/payments', icon: CreditCard },
      { name: 'Coupon Registry', href: '/admin/payments/coupons', icon: Layers },
      { name: 'Live Classes', href: '/admin/live-classes', icon: Video },
      { name: 'Chat', href: '/admin/chat', icon: MessageSquare },
      { name: 'Issues/Queries', href: '/admin/doubts', icon: Bell },
      { name: 'Lider Board', href: '/admin/gamification', icon: Gamepad2 },
      { name: 'Broadcast', href: '/admin/notifications', icon: Bell },
      { name: 'SMS Outbox', href: '/admin/sms', icon: MessageSquare },
    ],
  },
  {
    name: 'System',
    items: [
      { name: 'Active Sessions', href: '/admin/sessions', icon: Activity },
      { name: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldAlert },
      { name: 'Landing Page', href: '/admin/landing', icon: Layers },
      { name: 'Review moderation', href: '/admin/reviews', icon: MessageSquareHeart },
      { name: 'Promotion', href: '/admin/promotion', icon: Gift },
      { name: 'Branding', href: '/admin/branding', icon: Layers },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];
