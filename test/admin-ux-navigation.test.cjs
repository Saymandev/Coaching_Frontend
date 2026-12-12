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
