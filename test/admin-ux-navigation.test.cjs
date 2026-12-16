const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
const routes = ['inactive-students','missed-exams','student-follow-ups','restricted-students','device-recovery','overdue-payments','academic-performance','student-performance'];
test('all eight admin features have a dedicated page and sidebar route', () => {
  const nav = read('lib/navigation.ts');
  for (const route of routes) {
    assert.ok(fs.existsSync('app/(admin)/admin/'+route+'/page.tsx'),route);
    assert.ok(nav.includes("href: '/admin/"+route+"'"),route);
  }
  assert.ok(read('modules/search/components/command-menu.tsx').includes('adminNavigation.flatMap'));
});
test('inactive students are loaded on demand and not confused with missed exams', () => {
  const inactive = read('app/(admin)/admin/inactive-students/page.tsx');
  assert.ok(inactive.includes('enabled: false'));
  assert.ok(inactive.includes('AnalyticsService.getAtRiskStudents'));
  assert.ok(inactive.includes('void list.refetch()'));
  assert.ok(!inactive.includes('getRiskAssessment'));
  const dashboard = read('app/(admin)/admin/page.tsx');
  for (const route of ['inactive-students','missed-exams']) assert.ok(dashboard.includes('href="/admin/'+route+'"'));
});
test('missed exams and follow-ups share pagination, export and exact inquiry targets', () => {
  const registry = read('modules/student/components/missed-exam-registry.tsx');
  assert.ok(registry.includes("followUps ? 'FOLLOW_UP' : 'ALL'"));
  assert.ok(registry.includes('limit: 20'));
  assert.ok(registry.includes('collectRiskRegistry(AnalyticsService.getRiskAssessment'));
  assert.ok(registry.includes('downloadRiskRegistryPdf'));
  assert.ok(registry.includes('AnalyticsService.updateRiskInquiry(inquiryTarget._id'));
  assert.ok(registry.includes('batchId: inquiryTarget.batch._id'));
  assert.ok(registry.includes('examId: inquiryTarget.exam._id'));
  assert.ok(registry.includes('if (!ready) return;'));
});
test('dedicated access pages reuse existing admin-only restriction and device controls', () => {
  const access = read('modules/student/components/student-access-page.tsx');
  assert.ok(access.includes("user?.role === 'admin'"));
  assert.ok(access.includes('isRestricted:true'));
  assert.ok(access.includes('<ExamDeviceManagementModal'));
  assert.ok(access.includes('<BulkAccountRestrictionModal'));
  assert.ok(access.includes('<AccountRestrictionHistoryModal'));
  assert.ok(!access.includes('api.post('));
});
test('outstanding fees distinguishes overdue from all unpaid records', () => {
  const fees = read('app/(admin)/admin/overdue-payments/page.tsx');
  assert.ok(fees.includes('useDefaulters()'));
  assert.ok(fees.includes("filter==='all'||row.status==='OVERDUE'"));
});

test('mobile student navigation highlights practice exams and academic rank in the correct section', () => {
  const source = read('modules/student/components/student-bottom-nav.tsx');
  const body = source.split('const getIsActive = (href: string) => {')[1].split('\n  };')[0];
  const vm = require('node:vm');
  const active = (pathname, href) => vm.runInNewContext('(href => {' + body + '})(href)', { pathname, href });
  const tabs = ['/dashboard','/courses','/courses/exams','/courses/reports','/profile'];
  for (const [path, expected] of [
    ['/dashboard','/dashboard'],
    ['/courses','/courses'],
    ['/courses/live','/courses'],
    ['/courses/practice','/courses/exams'],
    ['/courses/practice/123','/courses/exams'],
    ['/courses/exams/routine','/courses/exams'],
    ['/courses/academic-leaderboard','/courses/reports'],
    ['/courses/reports','/courses/reports'],
    ['/profile','/profile'],
  ]) assert.deepEqual(tabs.filter(href => active(path,href)), [expected], path);
});
test('shared controls retain accessible labels and keyboard focus', () => {
  const filter = read('components/shared/matrix-filter.tsx');
  assert.ok(filter.includes('aria-label={placeholder}'));
  assert.ok(filter.includes('Remove ${field.label} filter'));
  assert.ok(filter.includes('htmlFor={'));
  const pagination = read('components/shared/matrix-pagination.tsx');
  assert.ok(pagination.includes('aria-label="Pagination"'));
  assert.ok(pagination.includes('aria-current={page === p'));
  assert.ok(!pagination.includes('Array(totalPages)'));
  for (const path of ['components/ui/input.tsx','components/ui/select.tsx']) {
    assert.ok(read(path).includes('focus-visible:ring-2'), path);
  }
});

test('student exam filter clearing resets omitted subject and paper selections', () => {
  const source = read('app/(student)/courses/exams/page.tsx');
  const body = source.split('const handleFilterChange = (newFilters: Record<string, any>) => {')[1].split('\n  };')[0];
  const values = {};
  const vm = require('node:vm');
  vm.runInNewContext(body, {
    newFilters: { search: 'biology' },
    setSearch: value => { values.search = value; },
    setSubject: value => { values.subject = value; },
    setPaper: value => { values.paper = value; },
    setPage: value => { values.page = value; },
  });
  assert.deepEqual(values, { search: 'biology', subject: 'all', paper: 'all', page: 1 });
  assert.ok(source.includes('<MatrixPagination'));
  assert.ok(!source.includes('Array(pagination.totalPages)'));
});
test('question bank and reports preserve accessible responsive controls', () => {
  const bank = read('app/(admin)/admin/question-bank/page.tsx');
  assert.ok(bank.includes("aria-pressed={tab==='analytics'}"));
  assert.ok(bank.includes("aria-pressed={tab==='content'}"));
  const reports = read('app/(student)/courses/reports/page.tsx');
  assert.ok(reports.includes('aria-label="Scrollable exam results"'));
  assert.ok(reports.includes('Official exams ({officialCount})'));
  assert.ok(reports.includes('Practice exams ({practiceCount})'));
});

test('admin payment and exam filter removal clears omitted fields', () => {
  const vm = require('node:vm');
  for (const [path, setters, expected] of [
    ['app/(admin)/admin/payments/page.tsx', ['setSearchTerm','setStatusFilter','setMethodFilter','setFromDate','setToDate','setPage'], ['roll','all','all','','',1]],
    ['app/(admin)/admin/exams/page.tsx', ['setSearchTerm','setCourseId','setBatchId','setExamType','setPage'], ['roll','all','all','all',1]],
  ]) {
    const body = read(path).split('const handleFilterChange = (newFilters: Record<string, any>) => {')[1].split('\n  };')[0];
    const values = [];
    vm.runInNewContext(body, { newFilters: { search:'roll' }, ...Object.fromEntries(setters.map(s=>[s,v=>values.push(v)])) });
    assert.deepEqual(values, expected, path);
  }
});
test('result filters preserve exam scope on search and reset course when cleared', () => {
  const vm = require('node:vm');
  const body = read('app/(admin)/admin/results/page.tsx').split('const handleFilterChange = (newFilters: Record<string, any>) => {')[1].split('\n  };')[0];
  const run = newFilters => {
    const calls = [];
    const names = ['setSearchTerm','setSelectedCourseId','setSelectedBatchIds','setSelectedExamIds','setResultSource','setPage','setSelectedIds'];
    vm.runInNewContext(body,{newFilters,selectedCourseId:'course-1',...Object.fromEntries(names.map(s=>[s,v=>calls.push([s,v])]))});
    return JSON.parse(JSON.stringify(calls));
  };
  const search = run({search:'roll',courseId:'course-1',source:'omr'});
  assert.ok(!search.some(([name])=>name==='setSelectedBatchIds'||name==='setSelectedExamIds'));
  const reset = run({search:'roll'});
  assert.deepEqual(reset.find(([name])=>name==='setSelectedCourseId'),['setSelectedCourseId',null]);
  assert.deepEqual(reset.find(([name])=>name==='setSelectedExamIds'),['setSelectedExamIds',[]]);
});

test('student and admin screens use plain English for common actions', () => {
  for (const [path, oldText, newText] of [
    ['app/(student)/courses/exams/page.tsx','INITIALIZE EVALUATION','Start exam'],
    ['app/(student)/courses/page.tsx','Active Tactical Units','Enrolled courses'],
    ['app/(student)/courses/assignments/page.tsx','Initialize Submission','Submit assignment'],
    ['app/(student)/courses/achievements/page.tsx','Prestige <span','Achievements'],
    ['app/(student)/courses/live/page.tsx','Ongoing Transmissions','Live now'],
    ['app/(student)/courses/doubts/page.tsx','Query Signal','Ask a question'],
    ['app/(student)/profile/page.tsx','Update Protocol','Update password'],
    ['app/(student)/chat/page.tsx','Quantum Signal','Select a conversation'],
    ['app/(student)/dashboard/payments/page.tsx','Tactical Transaction History','Payment history'],
    ['app/(admin)/admin/branding/page.tsx','Sync Matrix','Save changes'],
    ['app/(admin)/admin/audit-logs/page.tsx','Temporal Start','From date'],
    ['app/(admin)/admin/settings/page.tsx','Current Cipher','Current password'],
    ['app/(admin)/admin/chat/page.tsx','Initialize a communication link','Select a conversation'],
  ]) {
    const source = read(path);
    assert.ok(!source.includes(oldText), path + ': old wording remains');
    assert.ok(source.includes(newText), path + ': missing clear wording');
  }
});

test('nested academic screens and shared components retain clear English', () => {
  for (const [path, oldText, newText] of [
    ['modules/course/components/course-player.tsx','Reset Matrix Connection','Refresh player'],
    ['modules/course/components/course-player.tsx','Awaiting Multimedia Uplink','No video available yet'],
    ['app/(student)/courses/watch/[id]/page.tsx','Decrypting Nexus Course Data','Loading course'],
    ['app/(student)/courses/exams/routine/page.tsx','Admit Card Protocol','download admit cards'],
    ['modules/assignment/components/assignment-submission-modal.tsx','Artifact Uplink URL','Submission link'],
    ['modules/assignment/components/assignment-form.tsx','Deploy Protocol','Create assignment'],
    ['modules/assignment/components/submissions-manager.tsx','Synchronize Grade','Save grade'],
    ['modules/course/components/curriculum-builder.tsx','Execute Matrix Sync','Save curriculum'],
    ['modules/result/components/offline-entry-modal.tsx','Commit Marks','Save marks'],
    ['modules/chat/components/chat-window.tsx','Recording Voice Protocol','Recording voice message'],
    ['modules/admin/components/user-form.tsx','Security Matrix Password','Password'],
    ['modules/enrollment/components/enrollment-table.tsx','Liquidity Matrix','Payment summary'],
    ['app/(admin)/admin/payments/coupons/page.tsx','Initialize Campaign','Create coupon'],
    ['app/teacher/batches/[id]/attendance/page.tsx','Synchronize Attendance','Save attendance'],
    ['app/accountant/dashboard/page.tsx','Liquidity Matrix','Payment summary'],
    ['modules/guardian/components/guardian-sidebar.tsx','ward nodes','student'],
  ]) {
    const source = read(path);
    assert.ok(!source.includes(oldText), path + ': old wording remains');
    assert.ok(source.includes(newText), path + ': missing clear wording');
  }
});

test('personal learning is feature gated and reuses private practice attempts', () => {
  const service = read('services/personal-learning-service.ts');
  const page = read('app/(student)/courses/learning/page.tsx');
  assert.ok(service.includes("NEXT_PUBLIC_PERSONAL_LEARNING_ENABLED === 'true'"));
  assert.ok(page.includes('personalLearningEnabled ? <LearningContent/>'));
  assert.ok(page.includes("router.push('/courses/practice/' + attempt.id)"));
  assert.ok(page.includes('controller.abort()'));
  assert.ok(read('modules/student/components/student-sidebar.tsx').includes("personalLearningEnabled ?"));
  assert.ok(read('app/(student)/courses/practice/page.tsx').includes('personalLearningEnabled &&'));
});

test('saved question controls remain inside personal learning', () => {
  const notebook = read('app/(student)/courses/learning/page.tsx');
  const saved = read('app/(student)/courses/learning/saved/page.tsx');
  const service = read('services/personal-learning-service.ts');
  assert.ok(notebook.includes('personalLearningService.setBookmark(exam.id, id, saved)'));
  assert.ok(saved.includes('personalLearningService.practiceSaved(selected)'));
  assert.ok(saved.includes("router.push('/courses/practice/' + attempt.id)"));
  assert.ok(saved.includes('disabled={!row.question || busy}'));
  assert.ok(saved.includes('personalLearningEnabled ? <SavedContent/>'));
  assert.ok(service.includes('/practice-exam/review/bookmarks/practice'));
  assert.ok(read('modules/student/components/student-sidebar.tsx').includes("href: '/courses/learning/saved'"));
  for (const path of ['app/(student)/courses/exams/[attemptId]/page.tsx', 'app/(student)/courses/exams/result/[resultId]/page.tsx', 'app/(student)/courses/practice/[attemptId]/page.tsx']) {
    assert.ok(!read(path).includes('personalLearningService'), path);
  }
});

test('revision center stays within personal learning and reuses the practice engine', () => {
  const page = read('app/(student)/courses/learning/revision/page.tsx');
  const service = read('services/personal-learning-service.ts');
  assert.ok(page.includes('personalLearningEnabled ? <RevisionContent/>'));
  assert.ok(page.includes('personalLearningService.startRevision(row.key)'));
  assert.ok(page.includes('personalLearningService.syncRevision(row.key)'));
  assert.ok(page.includes("router.push('/courses/practice/' + attempt.id)"));
  assert.ok(page.includes('Counts below cover the current page.'));
  assert.ok(service.includes('/practice-exam/review/revision/start'));
  assert.ok(read('modules/student/components/student-sidebar.tsx').includes("href: '/courses/learning/revision'"));
});

test('learning overview uses bounded real API previews with explicit metric scope', () => {
  const page = read('app/(student)/courses/learning/overview/page.tsx');
  assert.ok(page.includes('personalLearningEnabled ? <OverviewContent/>'));
  assert.ok(page.includes('personalLearningService.sources(1, signal)'));
  assert.ok(page.includes('personalLearningService.savedQuestions(1, signal)'));
  assert.ok(page.includes('practiceService.history(1)'));
  assert.ok(page.includes('These are not account-wide totals.'));
  assert.ok(page.includes('completed attempts among the latest 20'));
  assert.ok(page.includes('totals.correct / totals.total'));
  assert.ok(page.includes('controller.abort()'));
  assert.ok(read('modules/student/components/student-sidebar.tsx').includes("href: '/courses/learning/overview'"));
});

test('compact mistake notebook retains paging and uses valid available practice sizes', () => {
  const page = read('app/(student)/courses/learning/page.tsx');
  assert.ok(page.includes('Search exams on this page'));
  assert.ok(page.includes('aria-label="Select exam"'));
  assert.ok(page.includes('max-h-[24rem]'));
  assert.ok(page.includes('n <= maxCount'));
  assert.ok(page.includes('aria-label="Practice question count"'));
  assert.ok(page.includes('aria-label="Question pages"'));
  assert.ok(page.includes('aria-label="Exam pages"'));
});

test('exam selector is a responsive modal without a persistent sidebar or changing selection during pagination', () => {
  const page = read('app/(student)/courses/learning/page.tsx');
  assert.ok(page.includes('<Dialog open={open}'));
  assert.ok(page.includes('<DialogTrigger asChild>'));
  assert.ok(page.includes('<DialogContent'));
  assert.ok(page.includes('max-sm:bottom-0'));
  assert.ok(page.includes('sm:max-w-xl'));
  assert.ok(page.includes('setSelected(exam); setOpen(false);'));
  assert.ok(page.includes('setSelected(current => current ??'));
  assert.ok(page.includes('disabled={reviewBusy}'));
  assert.ok(!page.includes('lg:grid-cols-[minmax(0,0.85fr)'));
  assert.ok(page.includes('onBusyChange={setReviewBusy}'));
});

test('payment-only screen is based on own access status, not local payment guesses', () => {
  const gate = read('modules/student/components/payment-access-gate.tsx');
  const layout = read('app/(student)/layout.tsx');
  assert.ok(gate.includes('/enrollment/my/payment-access'));
  assert.ok(gate.includes('if (!data?.paymentOnly)'));
  assert.ok(gate.includes('PurchaseRequestModal'));
  assert.ok(gate.includes('paymentHistory'));
  assert.ok(layout.includes('<PaymentAccessGate'));
});
test('admin ranking and PDF use the same student-status filter and distinguish historical comparisons', () => {
  const page = read('app/(admin)/admin/academic-leaderboard/page.tsx');
  assert.ok(page.includes('studentStatus,'));
  assert.ok(page.includes('Historical Score Comparison'));
  assert.ok(page.includes('...payload, limit: exportLimit'));
  assert.ok(page.includes("setStudentStatus('active')"));
});

test('admin exam editor does not duplicate standalone classification and keeps full-screen access', () => {
  const page = read('app/(admin)/admin/exams/page.tsx');
  const editor = read('modules/exam/components/exam-form.tsx');
  const table = read('modules/exam/components/exam-table.tsx');
  assert.ok(page.includes('classificationManagedExternally'));
  assert.ok(page.includes('onClassify={exam => void handleEdit(exam, true)}'));
  assert.ok(page.includes('<ClassificationDialog exam={classifyExam}'));
  assert.ok(table.includes('<ClassificationAction exam={exam}'));
  assert.ok(editor.includes('!classificationManagedExternally && enableAcademicBuilder && initialData'));
  assert.ok(editor.includes("initialData ? 'Edit exam' : 'Create exam'"));
  assert.ok(editor.includes('aria-pressed={fullScreenBuilder}'));
});
