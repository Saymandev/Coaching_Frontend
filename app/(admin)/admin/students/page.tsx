'use client';
import { useState } from 'react';

import { useStudents } from '@/hooks/api/use-students';
import { useDebounce } from '@/hooks/use-debounce';
import { ResultService } from '@/services/result-service';
import { StudentService } from '@/services/student-service';
import { ExamDeviceManagementModal } from '@/modules/student/components/exam-device-management-modal';
import { StudentTable } from '@/modules/student/components/student-table';
import { BulkAccountRestrictionModal } from '@/modules/student/components/bulk-account-restriction-modal';
import { AccountRestrictionHistoryModal } from '@/modules/student/components/account-restriction-history-modal';
import { StudentForm, AdmissionDetails } from '@/modules/student/components/student-form';
import { AdmissionReceipt, AdmissionReceiptDetails } from '@/modules/student/components/admission-receipt';
import { BulkUploadStudentModal } from '@/modules/student/components/bulk-upload-student-modal';
import { BulkUploadEnrollmentModal } from '@/modules/student/components/bulk-upload-enrollment-modal';
import { Student, StudentFormValues } from '@/types/student';
import { 
  Plus, 
  Search, 
  UserPlus,
  ShieldX,
  BookOpen,
  LayoutGrid,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  KeyRound,
  UploadCloud,
  Download,
  Loader2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import * as XLSX from 'xlsx';
import { EnrollmentService } from '@/services/enrollment-service';
import { Input } from '@/components/ui/input';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/api/use-session';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ChatRestrictionModal } from '@/modules/chat/components/chat-restriction-modal';

import { MatrixFilter, FilterField } from '@/components/shared/matrix-filter';
import { MatrixPagination } from '@/components/shared/matrix-pagination';

export default function StudentsPage() {
  const { user } = useSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdmitting, setIsAdmitting] = useState(false);
  const [pendingAdmissionStudent, setPendingAdmissionStudent] = useState<Student | null>(null);
  const [admissionReceipt, setAdmissionReceipt] = useState<AdmissionReceiptDetails | null>(null);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isBulkRestrictionOpen, setIsBulkRestrictionOpen] = useState(false);
  const [bulkRestrictionAction, setBulkRestrictionAction] = useState<'restrict' | 'restore'>('restrict');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isBulkEnrollModalOpen, setIsBulkEnrollModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseId, setCourseId] = useState<string>('all');
  const [batchId, setBatchId] = useState<string>('all');
  const [omrRollStatus, setOmrRollStatus] = useState<string>('all');
  const [isRestricted, setIsRestricted] = useState<string>('all');
  
  const [page, setPage] = useState(1);
  const [restrictionTarget, setRestrictionTarget] = useState<{ id: string; name: string } | null>(null);
  const [examDeviceStudent, setExamDeviceStudent] = useState<Student | null>(null);
  const [historyTarget, setHistoryTarget] = useState<{ id: string; name: string } | null>(null);
  const [passwordResetTarget, setPasswordResetTarget] = useState<{ id: string; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const debouncedSearch = useDebounce(searchTerm, 500);

  const isAdmin = user?.role?.toLowerCase() === 'admin';

  const handleSelectStudent = (userId: string, checked: boolean) => {
    setSelectedUserIds((previous) => checked
      ? [...new Set([...previous, userId])]
      : previous.filter((id) => id !== userId));
  };

  const handleSelectPage = (checked: boolean) => {
    const pageIds: string[] = students.map((student: any) =>
      typeof student.user === 'string' ? student.user : student.user?._id || '',
    ).filter(Boolean);
    setSelectedUserIds((previous) => checked
      ? [...new Set([...previous, ...pageIds])]
      : previous.filter((id) => !pageIds.includes(id)));
  };

  const { courses } = useCourses();
  const { batches } = useBatches();

  const { 
    students, 
    pagination,
    isLoading,
    isError,
    error,
    createStudent, 
    updateStudent, 
    removeStudent,
    toggleChatRestriction,
    resolvePeerRestriction
  } = useStudents({ 
    page,
    limit: 12,
    search: debouncedSearch,
    courseId: courseId === 'all' ? undefined : courseId,
    batchId: batchId === 'all' ? undefined : batchId,
    omrRollStatus: omrRollStatus === 'all' ? undefined : omrRollStatus,
    isRestricted: isRestricted === 'all' ? undefined : isRestricted === 'true'
  });

  const handleEdit = (student: Student) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      removeStudent.mutate(id);
    }
  };

  const handleToggleChat = (userId: string) => {
    const student = students.find((s: any) => (s.user?._id || s.user) === userId);
    if (student?.user?.isChatRestricted) {
      toggleChatRestriction.mutate(userId);
    } else {
      setRestrictionTarget({ id: userId, name: student?.user?.fullName || student?.fullName || 'STUDENT' });
    }
  };

  const handleToggleAccountRestriction = (student: Student) => {
    const userId = student.user?._id;
    if (!userId || !isAdmin) return;
    setSelectedUserIds([userId]);
    setBulkRestrictionAction(student.user?.isAccountRestricted ? 'restore' : 'restrict');
    setIsBulkRestrictionOpen(true);
  };

  const handleViewAccountHistory = (student: Student) => {
    const userId = student.user?._id;
    if (!userId || !isAdmin) return;
    setHistoryTarget({ id: userId, name: student.user?.fullName || student.fullName || 'Student' });
  };

  const handleResetPassword = (student: any) => {
    const userId = student.user?._id || student.user;
    const name = student.user?.fullName || student.fullName || 'STUDENT';
    setPasswordResetTarget({ id: userId, name });
    setNewPassword('');
  };

  const handleConfirmPasswordReset = async () => {
    if (!passwordResetTarget || !newPassword.trim()) return;
    setIsResettingPassword(true);
    try {
      await api.patch(`/user/${passwordResetTarget.id}`, { password: newPassword });
      alert(`Password for ${passwordResetTarget.name} has been updated successfully.`);
      setPasswordResetTarget(null);
      setNewPassword('');
    } catch (err) {
      alert('Failed to reset password. Please try again.');
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleFormSubmit = async (data: StudentFormValues, admission?: AdmissionDetails) => {
    const payload: any = { ...data };
    
    if (payload.guardian === 'none' || payload.guardian === '') {
      delete payload.guardian;
    }
    


    if (payload.password === '') {
      delete payload.password;
    }

    if (selectedStudent) {
      updateStudent.mutate(
        { id: selectedStudent._id, data: payload },
        { onSuccess: () => setIsModalOpen(false) }
      );
    } else if (admission) {
      setIsAdmitting(true);
      try {
        // Keep the newly created profile if enrollment fails, so a retry
        // never creates a duplicate student or account.
        const student = pendingAdmissionStudent || await createStudent.mutateAsync(payload);
        setPendingAdmissionStudent(student);
        const enrollment = await EnrollmentService.create({
          student: student._id,
          batch: admission.batch,
          enrollmentType: 'manual',
          modalityChoice: admission.paidAmount >= admission.totalAmount ? 'full' : 'installments',
          totalAmount: admission.totalAmount,
          paidAmount: admission.paidAmount,
          paymentMethod: admission.paymentMethod,
          overdueDate: admission.overdueDate,
          autoRestrictOnOverdue: admission.autoRestrictOnOverdue,
        });
        queryClient.invalidateQueries({ queryKey: ['enrollments'] });
        queryClient.invalidateQueries({ queryKey: ['payments'] });
        queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
        const batch = batches.find((item) => item._id === admission.batch);
        setAdmissionReceipt({
          studentName: data.fullName,
          studentRoll: student.omrRoll || 'Not assigned',
          studentPhone: student.user?.phoneNumber || data.phoneNumber,
          batchName: batch?.name || 'Batch',
          courseName: batch?.course?.title || 'Course',
          courseFee: enrollment.totalAmount ?? admission.totalAmount,
          paidAmount: enrollment.paidAmount ?? admission.paidAmount,
          dueAmount: enrollment.balanceAmount ?? admission.totalAmount - admission.paidAmount,
          paymentMethod: admission.paymentMethod,
          paymentId: enrollment.initialPaymentId,
          invoiceNumber: enrollment.initialInvoiceNumber,
          enrolledAt: enrollment.enrollmentDate || new Date().toISOString(),
        });
        setPendingAdmissionStudent(null);
        setIsModalOpen(false);
      } catch (error: any) {
        toast({
          title: pendingAdmissionStudent ? 'Could not finish enrollment' : 'Could not complete admission',
          description: error.response?.data?.message || error.message || 'Please try again.',
          variant: 'destructive',
        });
      } finally {
        setIsAdmitting(false);
      }
    } else {
      createStudent.mutate(payload, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      // Fetch all students matching current filters using paginated chunks
      let allStudents: any[] = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const allStudentsRes = await StudentService.getAll({
          page: currentPage,
          limit: 1000,
          search: debouncedSearch || undefined,
          courseId: courseId === 'all' ? undefined : courseId,
          batchId: batchId === 'all' ? undefined : batchId,
          omrRollStatus: omrRollStatus === 'all' ? undefined : omrRollStatus,
      isRestricted: isRestricted === 'all' ? undefined : isRestricted === 'true'
        });
        
        if (allStudentsRes?.data) {
          allStudents = [...allStudents, ...allStudentsRes.data];
        }
        totalPages = allStudentsRes?.totalPages || 1;
        currentPage++;
      } while (currentPage <= totalPages);

      if (allStudents.length === 0) {
        alert('No students found with the current filters.');
        return;
      }

      // Determine batch name for the export
      let batchNameMap: Record<string, string> = {};
      const selectedBatch = batches?.find((b: any) => b._id === batchId);

      if (batchId !== 'all' && selectedBatch) {
        // All students belong to this batch
        allStudents.forEach((s: any) => {
          batchNameMap[s._id] = selectedBatch.name;
        });
      } else {
        // Fetch enrollments for each student to get batch names using paginated chunks
        try {
          let allEnrollments: any[] = [];
          let enrPage = 1;
          let enrTotalPages = 1;

          do {
            const enrollRes = await EnrollmentService.getAll({ page: enrPage, limit: 1000 });
            if (enrollRes?.data) {
              allEnrollments = [...allEnrollments, ...enrollRes.data];
            }
            enrTotalPages = enrollRes?.totalPages || 1;
            enrPage++;
          } while (enrPage <= enrTotalPages);

          allEnrollments.forEach((e: any) => {
            const studentId = e.student?._id || e.student;
            const bName = e.batch?.name || '';
            if (studentId && bName) {
              if (batchNameMap[studentId]) {
                // Append if student has multiple batches
                if (!batchNameMap[studentId].includes(bName)) {
                  batchNameMap[studentId] += `, ${bName}`;
                }
              } else {
                batchNameMap[studentId] = bName;
              }
            }
          });
        } catch {
          // If enrollment fetch fails, leave batch empty
        }
      }

      // Build rows
      const rows = allStudents.map((s: any, idx: number) => ({
        'SL': idx + 1,
        'Name': s.user?.fullName || s.fullName || '',
        'OMR Roll': s.omrRoll || '',
        'Batch': batchNameMap[s._id] || '',
        'Phone': s.user?.phoneNumber || s.phoneNumber || '',
        'Guardian Phone': s.guardianPhone || '',
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      // Set column widths
      ws['!cols'] = [
        { wch: 5 },   // SL
        { wch: 30 },  // Name
        { wch: 12 },  // OMR Roll
        { wch: 25 },  // Batch
        { wch: 18 },  // Phone
        { wch: 18 },  // Guardian Phone
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Students');

      const fileName = selectedBatch 
        ? `Students_${selectedBatch.name.replace(/\s+/g, '_')}.xlsx`
        : 'All_Students.xlsx';
      XLSX.writeFile(wb, fileName);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export student data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadReport = async (student: Student) => {
    try {
      const results = await ResultService.getStudentProgressReport(student._id);
      
      if (!results || results.length === 0) {
        alert('No examination results found for this student.');
        return;
      }

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const rowsHtml = results.map((res: any, index: number) => {
          const date = new Date(res.submittedAt || res.createdAt).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
          });
          const examTitle = res.exam?.title || 'Unknown Exam';
          const marksObtained = res.totalMarksObtained ?? 0;
          const totalMarks = res.exam?.totalMarks || res.totalMarks || 0;
          const correct = res.totalCorrect ?? 0;
          const wrong = res.totalWrong ?? 0;
          const skipped = res.totalSkipped ?? 0;
          const penalty = res.totalNegativeMarks ?? 0;
          const status = res.isPassed ? 'PASS' : 'FAIL';
          const rank = res.rank ?? 'N/A';
          const highest = res.highestMark ?? 'N/A';
          
          return `
            <tr>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${index + 1}</td>
              <td style="border: 1px solid #000; padding: 6px 8px; font-size: 11px; color: #000;">${examTitle}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${date}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${correct}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${wrong}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${skipped}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000;">${penalty > 0 ? `-${penalty}` : '0'}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; font-weight: bold;">${marksObtained} / ${totalMarks}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; font-weight: bold;">${highest}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; font-weight: bold;">${rank}</td>
              <td style="text-align: center; border: 1px solid #000; padding: 6px; font-size: 11px; color: #000; font-weight: bold;">${status}</td>
            </tr>
          `;
        }).join('');

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Progress_Report_${student.user?.fullName?.replace(/\\s+/g, '_') || 'Student'}</title>
              <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
              <style>
                @page {
                  size: A4 portrait;
                  margin: 15mm 15mm 20mm 15mm;
                }
                body {
                  font-family: 'Outfit', sans-serif;
                  color: #000000;
                  margin: 0;
                  padding: 0;
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                  background-color: #ffffff;
                }
                .container { width: 100%; }
                .header-wrapper {
                  border-bottom: 2px solid #000000;
                  padding-bottom: 12px;
                  margin-bottom: 20px;
                  text-align: center;
                }
                .institution-title {
                  font-size: 28px;
                  font-weight: 800;
                  text-transform: uppercase;
                  letter-spacing: 1px;
                  margin: 0 0 5px 0;
                  color: #000000;
                }
                .report-title {
                  font-size: 16px;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 2px;
                  margin-bottom: 15px;
                  text-align: center;
                }
                .student-info {
                  font-size: 13px;
                  font-weight: 600;
                  margin-bottom: 20px;
                }
                .student-info div { margin-bottom: 4px; }
                .result-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-top: 15px;
                  font-size: 12px;
                  border: 1px solid #000000;
                }
                .result-table th {
                  background-color: #ffffff;
                  color: #000000;
                  font-weight: bold;
                  text-transform: uppercase;
                  padding: 8px 6px;
                  border: 1px solid #000000;
                  font-size: 11px;
                }
                .result-table td {
                  padding: 6px 6px;
                  border: 1px solid #000000;
                  color: #000000;
                }
                .footer {
                  margin-top: 60px;
                  display: flex;
                  justify-content: space-between;
                  font-size: 12px;
                }
                .signature-box {
                  width: 200px;
                  text-align: center;
                  border-top: 1px solid #000000;
                  padding-top: 8px;
                  font-weight: 700;
                  text-transform: uppercase;
                  color: #000000;
                  font-size: 10px;
                  letter-spacing: 1px;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header-wrapper">
                  <h1 class="institution-title">Zahid Admission Care</h1>
                </div>
                <div class="report-title">Academic Progress Report</div>
                
                <div class="student-info">
                  <div><strong>Student Name:</strong> ${student.user?.fullName || 'N/A'}</div>
                  <div><strong>Student ID:</strong> ${student.studentId || 'N/A'}</div>
                  <div><strong>OMR Roll:</strong> ${student.omrRoll || 'N/A'}</div>
                  <div><strong>Institution:</strong> ${(student as any).institution || student.institutionName || 'N/A'}</div>
                  <div><strong>Phone:</strong> ${student.user?.phoneNumber || 'N/A'}</div>
                </div>

                <table class="result-table">
                  <thead>
                    <tr>
                      <th style="width: 30px; border: 1px solid #000; text-align: center;">SL</th>
                      <th style="border: 1px solid #000; text-align: left; padding-left: 8px;">Examination Title</th>
                      <th style="width: 80px; border: 1px solid #000; text-align: center;">Date</th>
                      <th style="width: 45px; border: 1px solid #000; text-align: center;">Right</th>
                      <th style="width: 45px; border: 1px solid #000; text-align: center;">Wrong</th>
                      <th style="width: 45px; border: 1px solid #000; text-align: center;">Skip</th>
                      <th style="width: 55px; border: 1px solid #000; text-align: center;">Penalty</th>
                      <th style="width: 70px; border: 1px solid #000; text-align: center;">Score</th>
                      <th style="width: 50px; border: 1px solid #000; text-align: center;">Highest</th>
                      <th style="width: 50px; border: 1px solid #000; text-align: center;">Merit</th>
                      <th style="width: 60px; border: 1px solid #000; text-align: center;">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rowsHtml}
                  </tbody>
                </table>

                <div class="footer">
                  <div class="signature-box" style="border-top: none;">
                    Date of Issue: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <div class="signature-box">
                    Academic Director
                  </div>
                </div>
              </div>
              <script>
                window.onload = function() { window.print(); };
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate progress report.');
    }
  };

  const studentFilterFields: FilterField[] = [
    {
      id: 'omrRollStatus',
      label: 'OMR Roll',
      type: 'select',
      icon: ShieldCheck,
      options: [
        { label: 'Without OMR roll', value: 'missing' },
        { label: 'With OMR roll', value: 'assigned' }
      ]
    },
    {
      id: 'courseId',
      label: 'Course',
      type: 'select',
      icon: BookOpen,
      options: courses?.map((c: any) => ({ label: c.title, value: c._id })) || []
    },
    {
      id: 'batchId',
      label: 'Batch',
      type: 'select',
      icon: LayoutGrid,
      options: batches?.filter((b: any) => courseId === 'all' || (b.course?._id || b.course) === courseId).map((b: any) => ({ label: b.name, value: b._id })) || []
    },
    {
      id: 'isRestricted',
      label: 'Status',
      type: 'select',
      icon: ShieldX,
      options: [
        { label: 'Active', value: 'false' },
        { label: 'Restricted', value: 'true' }
      ]
    }
  ];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setSearchTerm(newFilters.search !== undefined ? newFilters.search : '');
    setCourseId(newFilters.courseId !== undefined ? newFilters.courseId : 'all');
    setBatchId(newFilters.batchId !== undefined ? newFilters.batchId : 'all');
    setOmrRollStatus(newFilters.omrRollStatus !== undefined ? newFilters.omrRollStatus : 'all');
    setIsRestricted(newFilters.isRestricted !== undefined ? newFilters.isRestricted : 'all');
    setPage(1);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* BATCH Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border/50 pb-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">STUDENTS</span>
          </div>
          <h1 className="text-3xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
            Students
          </h1>
          <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-muted-foreground bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Manage student profiles and admissions
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:gap-4 md:w-auto">
          {isAdmin && (
            <Button
              variant="outline"
              onClick={() => { setBulkRestrictionAction('restrict'); setIsBulkRestrictionOpen(true); }}
              className="h-12 md:h-16 rounded-xl px-5 text-xs font-bold gap-2 w-full sm:w-auto"
            >
              <ShieldX className="h-4 w-4" /> Bulk account access
              {selectedUserIds.length > 0 && ` (${selectedUserIds.length})`}
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                className="h-12 md:h-16 px-6 md:px-10 rounded-xl md:rounded-2xl bg-muted text-foreground border border-border hover:bg-muted/80 text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] gap-3 md:gap-4 w-full sm:w-auto"
              >
                More Options <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-background border border-border rounded-xl p-1">
              <DropdownMenuItem 
                onClick={handleExportExcel}
                disabled={isExporting}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-500 focus:bg-emerald-500/10 focus:text-emerald-500 cursor-pointer text-[11px] font-black uppercase tracking-widest"
              >
                {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {isExporting ? 'Exporting...' : 'Export Excel'}
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setIsBulkEnrollModalOpen(true)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-amber-500 focus:bg-amber-500/10 focus:text-amber-500 cursor-pointer text-[11px] font-black uppercase tracking-widest"
              >
                <UploadCloud className="h-4 w-4" />
                Upload & Enroll
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setIsBulkModalOpen(true)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-foreground focus:bg-muted cursor-pointer text-[11px] font-black uppercase tracking-widest"
              >
                <UploadCloud className="h-4 w-4" />
                Bulk Upload
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button 
            onClick={() => {
              setSelectedStudent(null);
              setIsModalOpen(true);
            }}
            className="h-12 md:h-16 px-6 md:px-10 rounded-xl md:rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-brand-500/20 gap-3 md:gap-4 w-full sm:w-auto"
          >
            <UserPlus className="h-4 w-4 md:h-5 md:w-5" /> Add Student & Enroll
          </Button>
        </div>
      </div>

      <MatrixFilter 
        fields={studentFilterFields}
        onFilterChange={handleFilterChange}
        initialFilters={{
          search: searchTerm,
          courseId,
          batchId,
          isRestricted,
          omrRollStatus
        }}
        placeholder="Search students..."
      />

      {isAdmin && selectedUserIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-500/30 bg-brand-500/5 p-4 text-sm">
          <span className="font-semibold">{selectedUserIds.length} student(s) selected (across pages)</span>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setSelectedUserIds([])}>Clear selection</Button>
            <Button size="sm" onClick={() => setIsBulkRestrictionOpen(true)}>Restrict / Restore selected</Button>
          </div>
        </div>
      )}

      {/* Main Table HUD */}
      {isError ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Unable to load students. Please retry after checking the Student API.
          {process.env.NODE_ENV === 'development' && error instanceof Error && (
            <p className="mt-2 text-xs">{error.message}</p>
          )}
        </div>
      ) : isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-16 w-full rounded-xl bg-muted/50" />
          <Skeleton className="h-64 w-full rounded-2xl bg-muted/50" />
        </div>
      ) : (
        <>
          <StudentTable 
            data={students}
            selectionEnabled={isAdmin}
            selectedUserIds={selectedUserIds}
            onSelectStudent={handleSelectStudent}
            onSelectAll={handleSelectPage} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
            onView={handleEdit}
            onToggleChat={handleToggleChat}
            onToggleAccountRestriction={handleToggleAccountRestriction}
            onViewAccountHistory={handleViewAccountHistory}
            onResolvePeerBlock={(id) => resolvePeerRestriction.mutate(id)}
            onDownloadReport={handleDownloadReport}
            onResetPassword={handleResetPassword}
            onExamDevice={isAdmin ? setExamDeviceStudent : undefined}
          />

          <MatrixPagination 
            page={pagination?.page || 1}
            totalPages={pagination?.totalPages || 1}
            total={pagination?.total || 0}
            onPageChange={setPage}
            label="Students"
          />
        </>
      )}

      {/* Identity Configuration Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl bg-background border-border rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-8 overflow-hidden">
          <div className="absolute top-0 right-0 p-20 -m-10 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none" />
          
          <DialogHeader className="relative z-10 space-y-3 md:space-y-4 mb-6 md:mb-8">
            <div className="flex items-center gap-2 md:gap-3 text-brand-500">
               <ShieldCheck className="h-4 w-4 md:h-5 md:w-5" />
               <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em]">Student Details</span>
            </div>
            <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">
              {selectedStudent ? 'Update Student' : 'Add Student & Enroll'}
            </DialogTitle>
            <DialogDescription className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {selectedStudent 
                ? 'Update the details for this student.' 
                : 'Enter student details, choose a batch, and record the initial payment.'}
            </DialogDescription>
          </DialogHeader>

          <div className="relative z-10 max-h-[65vh] overflow-y-auto pr-4 no-scrollbar">
            {pendingAdmissionStudent && !selectedStudent && (
              <div role="status" className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
                Student profile created (ID: {pendingAdmissionStudent.studentId}). Enrollment is not complete. Please submit again to finish enrollment without creating a duplicate student.
              </div>
            )}
            <StudentForm 
              initialData={selectedStudent} 
              onSubmit={handleFormSubmit}
              enableAdmission={!selectedStudent}
              availableBatches={batches}
              isLoading={isAdmitting || createStudent.isPending || updateStudent.isPending}
            />
          </div>
        </DialogContent>
      </Dialog>

      <AdmissionReceipt receipt={admissionReceipt} onClose={() => setAdmissionReceipt(null)} />

      {/* Password Reset Dialog */}
      <Dialog open={!!passwordResetTarget} onOpenChange={(open) => { if (!open) { setPasswordResetTarget(null); setNewPassword(''); } }}>
        <DialogContent className="max-w-md bg-background border-border rounded-[1.5rem] p-8">
          <DialogHeader className="space-y-3 mb-6">
            <div className="flex items-center gap-2 text-amber-500">
              <KeyRound className="h-5 w-5" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Account security</span>
            </div>
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
              Reset <span className="text-amber-500">Password</span>
            </DialogTitle>
            <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Set a new password for <span className="text-foreground">{passwordResetTarget?.name}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              placeholder="Enter new password..."
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="bg-background border-amber-500/30 focus:border-amber-500 h-12"
              onKeyDown={(e) => { if (e.key === 'Enter') handleConfirmPasswordReset(); }}
            />
            <Button
              onClick={handleConfirmPasswordReset}
              disabled={!newPassword.trim() || isResettingPassword}
              className="w-full h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-[11px] font-black uppercase tracking-[0.3em]"
            >
              {isResettingPassword ? 'Updating...' : 'Confirm Password Reset'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Protocol Modulation Matrix */}
      {restrictionTarget && (
        <ChatRestrictionModal 
          isOpen={!!restrictionTarget}
          onClose={() => setRestrictionTarget(null)}
          userId={restrictionTarget.id}
          userName={restrictionTarget.name}
        />
      )}

      {isAdmin && isBulkRestrictionOpen && (
        <BulkAccountRestrictionModal
          open={isBulkRestrictionOpen}
          onOpenChange={setIsBulkRestrictionOpen}
          selectedUserIds={selectedUserIds}
          initialAction={bulkRestrictionAction}
          onApplied={() => setSelectedUserIds([])}
        />
      )}

      {isAdmin && examDeviceStudent && (
        <ExamDeviceManagementModal key={examDeviceStudent._id} student={examDeviceStudent} onClose={() => setExamDeviceStudent(null)} />
      )}

      {isAdmin && historyTarget && (
        <AccountRestrictionHistoryModal
          open={!!historyTarget}
          onOpenChange={(open) => { if (!open) setHistoryTarget(null); }}
          userId={historyTarget.id}
          studentName={historyTarget.name}
        />
      )}

      <BulkUploadStudentModal 
        open={isBulkModalOpen} 
        onOpenChange={setIsBulkModalOpen} 
        onSuccess={() => {
          setIsBulkModalOpen(false);
          // Query invalidation is handled in the modal
        }}
      />

      <BulkUploadEnrollmentModal 
        open={isBulkEnrollModalOpen} 
        onOpenChange={setIsBulkEnrollModalOpen}
        onSuccess={() => {
          setIsBulkEnrollModalOpen(false);
        }}
      />
    </div>
  );
}
