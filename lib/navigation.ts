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
  Database,
  UserMinus,
  CalendarX,
  PhoneCall,
  Smartphone,
  Wallet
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
      { name: 'Inactive students', href: '/admin/inactive-students', icon: UserMinus },
      { name: 'Missed exams', href: '/admin/missed-exams', icon: CalendarX },
      { name: 'Student follow-ups', href: '/admin/student-follow-ups', icon: PhoneCall },
      { name: 'Restricted students', href: '/admin/restricted-students', icon: ShieldAlert },
      { name: 'Device recovery', href: '/admin/device-recovery', icon: Smartphone },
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
      { name: 'Academic routine', href: '/admin/academic-routine', icon: CalendarDays },
      { name: 'Content library', href: '/admin/content', icon: Layers },
      { name: 'Live classes', href: '/admin/live-classes', icon: Video },
    ],
  },
  {
    name: 'Exams & results',
    items: [
      { name: 'Exams', href: '/admin/exams', icon: FileText },
      { name: 'Question bank', href: '/admin/question-bank', icon: Database },
      { name: 'Results', href: '/admin/results', icon: BarChart3 },
      { name: 'Academic rank', href: '/admin/academic-leaderboard', icon: Trophy },
      { name: 'Academic performance', href: '/admin/academic-performance', icon: BarChart3 },
      { name: 'Student performance', href: '/admin/student-performance', icon: Activity },
      { name: 'OMR scan', href: '/admin/offline-exams', icon: Printer },
      { name: 'Assignments', href: '/admin/assignments', icon: ClipboardList },
      { name: 'XP leaderboard', href: '/admin/gamification', icon: Gamepad2 },
    ],
  },
  {
    name: 'Finance',
    items: [
      { name: 'Enrollments', href: '/admin/enrollments', icon: ClipboardList },
      { name: 'Payments', href: '/admin/payments', icon: CreditCard },
      { name: 'Outstanding fees', href: '/admin/overdue-payments', icon: Wallet },
      { name: 'Coupons', href: '/admin/payments/coupons', icon: Layers },
      { name: 'Financial reports', href: '/admin/reports', icon: ClipboardList },
    ],
  },
  {
    name: 'Communication',
    items: [
      { name: 'Chat', href: '/admin/chat', icon: MessageSquare },
      { name: 'Messenger inbox', href: '/admin/messenger', icon: MessageSquare },
      { name: 'Student questions', href: '/admin/doubts', icon: Bell },
      { name: 'Notifications', href: '/admin/notifications', icon: Bell },
      { name: 'SMS outbox', href: '/admin/sms', icon: MessageSquare },
    ],
  },
  {
    name: 'Administration',
    items: [
      { name: 'Active sessions', href: '/admin/sessions', icon: Activity },
      { name: 'Audit logs', href: '/admin/audit-logs', icon: ShieldAlert },
      { name: 'Landing page', href: '/admin/landing', icon: Layers },
      { name: 'Reviews', href: '/admin/reviews', icon: MessageSquareHeart },
      { name: 'Promotion', href: '/admin/promotion', icon: Gift },
      { name: 'Branding', href: '/admin/branding', icon: Layers },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

