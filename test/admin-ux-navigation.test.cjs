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
