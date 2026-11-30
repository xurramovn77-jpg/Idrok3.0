(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.IDROK_CORE = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEFAULT_OWNER_NAME = 'Xurramov Nurislom';

  function hashCode(str) {
    let h = 2166136261;
    const input = String(str || '');
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  }

  function escapeXml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function buildCertificateSerial(courseId, userLogin, year) {
    const y = year || new Date().getFullYear();
    const code = String(courseId || 'COURSE')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 5) || 'IDROK';
    const sig = hashCode(`${courseId}:${String(userLogin || 'student').toLowerCase()}:${y}`).slice(0, 4);
    return `IDROK-${y}-${code}-${sig}`;
  }

  function slugifyFilename(value) {
    return String(value || 'sertifikat')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'sertifikat';
  }

  function buildCertificatesList(params) {
    const {
      courses = [],
      completedLessonIds = [],
      favoriteIds = [],
      customCertificates = [],
      userName = 'O‘quvchi',
      userLogin = 'student',
      ownerName = DEFAULT_OWNER_NAME,
    } = params || {};

    const doneSet = new Set(Array.isArray(completedLessonIds) ? completedLessonIds : []);
    const favSet = new Set(Array.isArray(favoriteIds) ? favoriteIds : []);
    const year = new Date().getFullYear();
    const todayText = new Date().toLocaleDateString('uz-UZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const earnedDefaults = [
      {
        id: 'cert-html-css-starter',
        courseId: 'html-css',
        title: 'HTML & CSS Asoslari',
        category: 'Frontend',
        status: 'Olingan',
        date: `${year}-yil`,
        issuedDate: todayText,
        color: '#2563EB',
        emoji: '🌐',
        progress: 100,
        grade: 'A+ (98%)',
        serialId: buildCertificateSerial('html-css-starter', userLogin, year),
        recipientName: userName || userLogin || 'IDROK O‘quvchisi',
        ownerLabel: `Sayt egasi: ${ownerName || DEFAULT_OWNER_NAME}`,
        ownerName: ownerName || DEFAULT_OWNER_NAME,
        verified: true,
      },
      {
        id: 'cert-js-starter',
        courseId: 'javascript',
        title: 'JavaScript Boshlang‘ich',
        category: 'Frontend',
        status: 'Olingan',
        date: `${year}-yil`,
        issuedDate: todayText,
        color: '#7C3AED',
        emoji: '⚡',
        progress: 100,
        grade: 'A (95%)',
        serialId: buildCertificateSerial('js-starter', userLogin, year),
        recipientName: userName || userLogin || 'IDROK O‘quvchisi',
        ownerLabel: `Sayt egasi: ${ownerName || DEFAULT_OWNER_NAME}`,
        ownerName: ownerName || DEFAULT_OWNER_NAME,
        verified: true,
      },
    ];

    const courseCerts = [];
    for (const course of courses) {
      if (!course || !course.id) continue;
      const lessons = Array.isArray(course.lessons) ? course.lessons : [];
      const doneCount = lessons.filter((l) => doneSet.has(l.id)).length;
      const hasProgress = doneCount > 0 || favSet.has(course.id);
      if (!hasProgress) continue;
      const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;
      const emoji =
        course.category === 'Python'
          ? '🐍'
          : course.category === 'Backend'
          ? '⚙️'
          : course.category === 'Mobil'
          ? '📱'
          : course.category === 'Fullstack'
          ? '🚀'
          : '🌐';
      courseCerts.push({
        id: `cert-${course.id}`,
        courseId: course.id,
        title: course.title,
        category: course.category || 'Frontend',
        status: pct >= 100 ? 'Olingan' : pct > 0 ? 'Davom etmoqda' : 'Boshlangan',
        date: `${year}-yil`,
        issuedDate: todayText,
        color: course.category === 'Python' ? '#DB2777' : '#2563EB',
        emoji,
        progress: pct,
        grade: pct >= 100 ? 'A+ (100%)' : `${pct}% jarayonda`,
        serialId: buildCertificateSerial(course.id, userLogin, year),
        recipientName: userName || userLogin || 'IDROK O‘quvchisi',
        ownerLabel: `Sayt egasi: ${ownerName || DEFAULT_OWNER_NAME}`,
        ownerName: ownerName || DEFAULT_OWNER_NAME,
        verified: pct >= 100,
      });
    }

    const adminCerts = (Array.isArray(customCertificates) ? customCertificates : [])
      .filter((c) => {
        if (!c || !c.title) return false;
        if (!c.targetLogin || c.targetLogin === '*' || c.targetLogin === 'all') return true;
        return String(c.targetLogin).trim().toLowerCase() === String(userLogin || '').trim().toLowerCase();
      })
      .map((c) => ({
        id: c.id || `cert-custom-${hashCode(c.title)}`,
        courseId: c.courseId || 'custom',
        title: c.title,
        category: c.category || 'Maxsus',
        status: 'Olingan',
        date: c.date || `${year}-yil`,
        issuedDate: c.issuedDate || todayText,
        color: c.color || '#D97706',
        emoji: c.emoji || '🏆',
        progress: 100,
        grade: c.grade || 'Imtiyozli',
        serialId: c.serialId || buildCertificateSerial(c.id || c.title, userLogin, year),
        recipientName: c.recipientName || userName || userLogin || 'IDROK O‘quvchisi',
        ownerLabel: `Sayt egasi: ${c.ownerName || ownerName || DEFAULT_OWNER_NAME}`,
        ownerName: c.ownerName || ownerName || DEFAULT_OWNER_NAME,
        verified: true,
      }));

    const seen = new Set();
    const merged = [];
    for (const item of [...adminCerts, ...earnedDefaults, ...courseCerts]) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
    }
    return merged;
  }

  function buildCertificateSvg(cert) {
    const title = escapeXml(cert?.title || 'Dasturlash kursi');
    const recipient = escapeXml(cert?.recipientName || 'IDROK O‘quvchisi');
    const serial = escapeXml(cert?.serialId || 'IDROK-2026-0001');
    const issuedDate = escapeXml(cert?.issuedDate || cert?.date || '2026-yil');
    const category = escapeXml(cert?.category || 'Dasturlash');
    const status = escapeXml(cert?.status || 'Olingan');
    const grade = escapeXml(cert?.grade || 'A+');
    const owner = escapeXml(cert?.ownerName || DEFAULT_OWNER_NAME);

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1130" width="1600" height="1130">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#14204A"/>
      <stop offset="55%" stop-color="#090F28"/>
      <stop offset="100%" stop-color="#040714"/>
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="35%" stop-color="#F59E0B"/>
      <stop offset="70%" stop-color="#FDE68A"/>
      <stop offset="100%" stop-color="#B45309"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#60A5FA"/>
      <stop offset="50%" stop-color="#A78BFA"/>
      <stop offset="100%" stop-color="#FACC15"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1130" fill="url(#bg)"/>
  <circle cx="800" cy="520" r="340" fill="none" stroke="#FACC15" stroke-opacity="0.06" stroke-width="2"/>
  <circle cx="800" cy="520" r="260" fill="none" stroke="#60A5FA" stroke-opacity="0.07" stroke-width="1.5"/>
  <rect x="34" y="34" width="1532" height="1062" rx="28" fill="none" stroke="url(#gold)" stroke-width="4"/>
  <rect x="52" y="52" width="1496" height="1026" rx="20" fill="none" stroke="url(#gold)" stroke-opacity="0.55" stroke-width="1.5"/>
  <path d="M52 120 L52 52 L120 52 M1480 52 L1548 52 L1548 120 M52 1010 L52 1078 L120 1078 M1480 1078 L1548 1078 L1548 1010" fill="none" stroke="#FDE68A" stroke-width="5" stroke-linecap="round"/>

  <g transform="translate(800,132)">
    <rect x="-150" y="-26" width="300" height="52" rx="26" fill="#0F172A" stroke="url(#gold)" stroke-width="2"/>
    <text x="0" y="7" text-anchor="middle" fill="#FDE68A" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="4">IDROK AKADEMIYA</text>
  </g>

  <text x="800" y="245" text-anchor="middle" fill="url(#gold)" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="64" font-weight="800" letter-spacing="8">SERTIFIKAT</text>
  <text x="800" y="288" text-anchor="middle" fill="#93C5FD" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="5">RASMIY MUVAFFAQIYAT HUJJATI</text>
  <line x1="560" y1="316" x2="1040" y2="316" stroke="url(#accent)" stroke-width="2" stroke-opacity="0.7"/>

  <text x="800" y="388" text-anchor="middle" fill="#CBD5E1" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="24" font-weight="500">Ushbu sertifikat quyidagi o‘quvchiga tantanali ravishda topshiriladi:</text>
  <text x="800" y="478" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="62" font-weight="800">${recipient}</text>
  <line x1="420" y1="508" x2="1180" y2="508" stroke="url(#gold)" stroke-width="2" stroke-opacity="0.65"/>

  <text x="800" y="576" text-anchor="middle" fill="#E2E8F0" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="24" font-weight="500">quyidagi yo‘nalish va amaliy dasturni muvaffaqiyatli o‘zlashtirgani uchun:</text>
  <rect x="290" y="612" width="1020" height="96" rx="22" fill="#1E293B" fill-opacity="0.65" stroke="#60A5FA" stroke-opacity="0.45" stroke-width="2"/>
  <text x="800" y="672" text-anchor="middle" fill="#FDE68A" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="36" font-weight="800">${title}</text>

  <text x="800" y="756" text-anchor="middle" fill="#93C5FD" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="21" font-weight="700">Yo‘nalish: ${category}  •  Holati: ${status}  •  Natija: ${grade}</text>

  <g transform="translate(130, 885)">
    <text x="0" y="0" fill="#94A3B8" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="2">SERTIFIKAT RAQAMI</text>
    <text x="0" y="34" fill="#FFFFFF" font-family="monospace" font-size="24" font-weight="700">${serial}</text>
    <text x="0" y="70" fill="#CBD5E1" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="18" font-weight="600">Berilgan sana: ${issuedDate}</text>
  </g>

  <g transform="translate(800, 915)">
    <circle cx="0" cy="0" r="64" fill="#0F172A" stroke="url(#gold)" stroke-width="3.5"/>
    <circle cx="0" cy="0" r="52" fill="none" stroke="url(#gold)" stroke-dasharray="6 4" stroke-width="1.5"/>
    <text x="0" y="-6" text-anchor="middle" fill="#FDE68A" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="16" font-weight="800" letter-spacing="2">IDROK</text>
    <text x="0" y="16" text-anchor="middle" fill="#34D399" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14" font-weight="800" letter-spacing="1">TASDIQLANDI</text>
  </g>

  <g transform="translate(1470, 975)">
    <line x1="-270" y1="-26" x2="0" y2="-26" stroke="url(#gold)" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="0" y="0" text-anchor="end" fill="#CBD5E1" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="17" font-weight="600">Sayt egasi: ${owner}</text>
  </g>
</svg>`;
  }

  function renderCertificateToCanvas(canvas, cert) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    const width = 1600;
    const height = 1130;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background radial gradient
    const bgGrad = ctx.createRadialGradient(800, 400, 80, 800, 560, 980);
    bgGrad.addColorStop(0, '#162452');
    bgGrad.addColorStop(0.55, '#090F28');
    bgGrad.addColorStop(1, '#040714');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle decorative rings
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.06)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(800, 520, 340, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.08)';
    ctx.beginPath();
    ctx.arc(800, 520, 260, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Gold gradient
    const goldGrad = ctx.createLinearGradient(0, 0, width, height);
    goldGrad.addColorStop(0, '#FEF08A');
    goldGrad.addColorStop(0.35, '#F59E0B');
    goldGrad.addColorStop(0.7, '#FDE68A');
    goldGrad.addColorStop(1, '#B45309');

    // Outer & inner frames
    function roundRectPath(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 4;
    roundRectPath(34, 34, width - 68, height - 68, 28);
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.5;
    roundRectPath(52, 52, width - 104, height - 104, 20);
    ctx.stroke();
    ctx.restore();

    // Corner ornaments
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const corners = [
      [[52, 120], [52, 52], [120, 52]],
      [[1480, 52], [1548, 52], [1548, 120]],
      [[52, 1010], [52, 1078], [120, 1078]],
      [[1480, 1078], [1548, 1078], [1548, 1010]],
    ];
    for (const [p1, p2, p3] of corners) {
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.lineTo(p3[0], p3[1]);
      ctx.stroke();
    }

    // Top badge
    roundRectPath(640, 106, 320, 52, 26);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = goldGrad;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('IDROK AKADEMIYA', 800, 140);

    // Main title
    ctx.fillStyle = goldGrad;
    ctx.font = '800 66px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('SERTIFIKAT', 800, 245);

    ctx.fillStyle = '#93C5FD';
    ctx.font = '700 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('RASMIY MUVAFFAQIYAT HUJJATI', 800, 288);

    // Divider
    const accentGrad = ctx.createLinearGradient(560, 0, 1040, 0);
    accentGrad.addColorStop(0, 'rgba(96,165,250,0)');
    accentGrad.addColorStop(0.5, 'rgba(167,139,250,0.85)');
    accentGrad.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.strokeStyle = accentGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(540, 318);
    ctx.lineTo(1060, 318);
    ctx.stroke();

    // Recipient
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 24px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Ushbu sertifikat quyidagi o‘quvchiga tantanali ravishda topshiriladi:', 800, 388);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 60px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(String(cert?.recipientName || 'IDROK O‘quvchisi'), 800, 476, 1280);

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(420, 508);
    ctx.lineTo(1180, 508);
    ctx.stroke();

    // Course box
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '500 24px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('quyidagi yo‘nalish va amaliy dasturni muvaffaqiyatli o‘zlashtirgani uchun:', 800, 574);

    roundRectPath(280, 610, 1040, 98, 22);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 36px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(String(cert?.title || 'Dasturlash kursi'), 800, 671, 980);

    ctx.fillStyle = '#93C5FD';
    ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(
      `Yo‘nalish: ${cert?.category || 'Dasturlash'}  •  Holati: ${cert?.status || 'Olingan'}  •  Natija: ${cert?.grade || 'A+'}`,
      800,
      756
    );

    // Bottom left: Serial & Date
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 16px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('SERTIFIKAT RAQAMI', 120, 885);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 23px monospace';
    ctx.fillText(String(cert?.serialId || 'IDROK-2026-0001'), 120, 920);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(`Berilgan sana: ${cert?.issuedDate || cert?.date || '2026-yil'}`, 120, 956);

    // Bottom center: Official Seal
    ctx.save();
    ctx.translate(800, 916);
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = goldGrad;
    ctx.stroke();

    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 16px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('IDROK', 0, -6);
    ctx.fillStyle = '#34D399';
    ctx.font = '800 14px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('TASDIQLANDI', 0, 18);
    ctx.restore();

    // Bottom right: Site owner smaller signature credit
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(1180, 956);
    ctx.lineTo(1480, 956);
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(`Sayt egasi: ${cert?.ownerName || DEFAULT_OWNER_NAME}`, 1480, 984);
    ctx.restore();

    return canvas.toDataURL('image/png');
  }

  function hasFullControlPanelAccess(params) {
    const { user, adminMap = {}, userRecordId, siteSettings = {} } = params || {};
    if (!user || !user.login) return false;
    const login = String(user.login).trim().toLowerCase();
    if (login === 'alpha' || login === 'nurislom' || login === 'xurramovn77') return true;
    if (user.role === 'Teacher' || user.role === 'Admin' || user.role === 'Owner') return true;
    if (userRecordId && adminMap && adminMap[userRecordId]) return true;
    if (siteSettings && siteSettings.openAdminAccess !== false) return true;
    return false;
  }

  function applyCourseOverrides(builtInCourses, customCourses, hiddenCourseIds, courseOverrides) {
    const hidden = new Set(Array.isArray(hiddenCourseIds) ? hiddenCourseIds : []);
    const overrides = courseOverrides && typeof courseOverrides === 'object' ? courseOverrides : {};
    const combined = [...(Array.isArray(builtInCourses) ? builtInCourses : []), ...(Array.isArray(customCourses) ? customCourses : [])];
    return combined
      .filter((c) => c && !hidden.has(c.id))
      .map((c) => {
        const ov = overrides[c.id];
        if (!ov || typeof ov !== 'object') return c;
        return {
          ...c,
          title: ov.title || c.title,
          category: ov.category || c.category,
          mentor: ov.mentor || c.mentor,
          duration: ov.duration || c.duration,
          price: ov.price || c.price,
          desc: ov.desc || c.desc,
        };
      });
  }

  function validateBackupSnapshot(raw) {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'Noto‘g‘ri JSON formati.' };
      if (!parsed.siteSettings && !parsed.adminData && !parsed.collections) {
        return { ok: false, error: 'Zaxira faylida IDROK ma’lumotlari topilmadi.' };
      }
      return { ok: true, data: parsed };
    } catch {
      return { ok: false, error: 'JSON o‘qib bo‘lmadi.' };
    }
  }

  return {
    DEFAULT_OWNER_NAME,
    hashCode,
    buildCertificateSerial,
    slugifyFilename,
    buildCertificatesList,
    buildCertificateSvg,
    renderCertificateToCanvas,
    hasFullControlPanelAccess,
    applyCourseOverrides,
    validateBackupSnapshot,
  };
});
