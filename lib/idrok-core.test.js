const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('./idrok-core.js');

test('buildCertificatesList includes starter earned certificates and bottom-right owner label', () => {
  const certs = core.buildCertificatesList({
    courses: [
      {
        id: 'python-1',
        title: 'Python Pro',
        category: 'Python',
        lessons: [{ id: 'p1' }, { id: 'p2' }],
      },
    ],
    completedLessonIds: ['p1', 'p2'],
    userName: 'Dilshodbek Karimov',
    userLogin: 'dilshod',
  });

  assert.equal(certs.length >= 3, true);
  assert.equal(certs[0].ownerLabel, 'Sayt egasi: Xurramov Nurislom');
  const pythonCert = certs.find((c) => c.courseId === 'python-1');
  assert.ok(pythonCert);
  assert.equal(pythonCert.progress, 100);
  assert.equal(pythonCert.status, 'Olingan');
  assert.equal(pythonCert.recipientName, 'Dilshodbek Karimov');
  assert.match(pythonCert.serialId, /^IDROK-\d{4}-/);
});

test('buildCertificateSvg renders certificate SVG with owner name in bottom right', () => {
  const svg = core.buildCertificateSvg({
    title: 'React & TypeScript',
    recipientName: 'Aziza Alimova',
    serialId: 'IDROK-2026-REACT-9999',
    issuedDate: '2026-yil',
    category: 'Frontend',
    status: 'Olingan',
    grade: 'A+',
    ownerName: 'Xurramov Nurislom',
  });
  assert.equal(svg.includes('<svg'), true);
  assert.equal(svg.includes('Aziza Alimova'), true);
  assert.equal(svg.includes('React &amp; TypeScript'), true);
  assert.equal(svg.includes('Sayt egasi: Xurramov Nurislom'), true);
  assert.equal(svg.includes('text-anchor="end"'), true);
});

test('hasFullControlPanelAccess grants 100% control for owner, admins, teachers, and openAdminAccess', () => {
  assert.equal(
    core.hasFullControlPanelAccess({ user: { login: 'Nurislom', role: 'Student' }, siteSettings: { openAdminAccess: false } }),
    true
  );
  assert.equal(
    core.hasFullControlPanelAccess({ user: { login: 'alpha', role: 'Student' }, siteSettings: { openAdminAccess: false } }),
    true
  );
  assert.equal(
    core.hasFullControlPanelAccess({ user: { login: 'ali', role: 'Teacher' }, siteSettings: { openAdminAccess: false } }),
    true
  );
  assert.equal(
    core.hasFullControlPanelAccess({ user: { login: 'student1', role: 'Student' }, siteSettings: { openAdminAccess: true } }),
    true
  );
  assert.equal(
    core.hasFullControlPanelAccess({
      user: { login: 'student1', role: 'Student' },
      adminMap: { u1: true },
      userRecordId: 'u1',
      siteSettings: { openAdminAccess: false },
    }),
    true
  );
  assert.equal(
    core.hasFullControlPanelAccess({ user: { login: 'student1', role: 'Student' }, siteSettings: { openAdminAccess: false } }),
    false
  );
});

test('applyCourseOverrides filters hidden courses and applies edits', () => {
  const out = core.applyCourseOverrides(
    [
      { id: 'c1', title: 'HTML', category: 'Frontend', price: 'Bepul', mentor: 'M1', duration: '5h', desc: 'D1' },
      { id: 'c2', title: 'CSS', category: 'Frontend', price: 'Bepul', mentor: 'M2', duration: '6h', desc: 'D2' },
    ],
    [{ id: 'c3', title: 'Go', category: 'Backend', price: '100 000', mentor: 'M3', duration: '12h', desc: 'D3' }],
    ['c2'],
    { c1: { title: 'HTML5 Pro', price: '50 000' } }
  );
  assert.equal(out.length, 2);
  assert.equal(out[0].title, 'HTML5 Pro');
  assert.equal(out[0].price, '50 000');
  assert.equal(out[1].id, 'c3');
});

test('validateBackupSnapshot validates valid and invalid backups', () => {
  assert.equal(core.validateBackupSnapshot('not-json').ok, false);
  assert.equal(core.validateBackupSnapshot('{"foo":1}').ok, false);
  assert.equal(core.validateBackupSnapshot('{"siteSettings":{"heroLine1":"Hi"}}').ok, true);
});
