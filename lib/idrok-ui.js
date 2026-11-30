(function (root) {
  function triggerBlobDownload(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 150);
  }

  function downloadCertificatePng(cert, onToast) {
    if (!root.IDROK_CORE) return;
    const canvas = document.createElement('canvas');
    const dataUrl = root.IDROK_CORE.renderCertificateToCanvas(canvas, cert);
    if (!dataUrl) {
      if (onToast) onToast('Sertifikat rasmini yaratishda xatolik yuz berdi.');
      return;
    }
    const slug = root.IDROK_CORE.slugifyFilename(`${cert.recipientName}-${cert.title}`);
    canvas.toBlob((blob) => {
      if (blob) {
        triggerBlobDownload(`IDROK-Sertifikat-${slug}.png`, blob);
        if (onToast) onToast('Sertifikat PNG formatida yuklab olindi ✓');
      }
    }, 'image/png');
  }

  function downloadCertificateSvg(cert, onToast) {
    if (!root.IDROK_CORE) return;
    const svg = root.IDROK_CORE.buildCertificateSvg(cert);
    const slug = root.IDROK_CORE.slugifyFilename(`${cert.recipientName}-${cert.title}`);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerBlobDownload(`IDROK-Sertifikat-${slug}.svg`, blob);
    if (onToast) onToast('Sertifikat SVG formatida yuklab olindi ✓');
  }

  function printCertificate(cert, onToast) {
    if (!root.IDROK_CORE) return;
    const svg = root.IDROK_CORE.buildCertificateSvg(cert);
    const frame = document.createElement('iframe');
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    frame.setAttribute('aria-hidden', 'true');
    document.body.appendChild(frame);
    const doc = frame.contentWindow && frame.contentWindow.document;
    if (!doc) {
      document.body.removeChild(frame);
      if (onToast) onToast('Chop etish oynasini ochib bo‘lmadi.');
      return;
    }
    doc.open();
    doc.write(
      `<!DOCTYPE html><html><head><title>${cert.title}</title><style>@page{size:landscape;margin:0}body{margin:0;background:#040714;display:flex;align-items:center;justify-content:center;min-height:100vh}svg{max-width:100vw;max-height:100vh;width:auto;height:auto}</style></head><body>${svg}</body></html>`
    );
    doc.close();
    setTimeout(() => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch {}
      setTimeout(() => {
        if (frame.parentNode) frame.parentNode.removeChild(frame);
      }, 1500);
    }, 250);
  }

  function CertificateCardPreview(props) {
    const { React, cert } = props;
    const h = React.createElement;
    if (!cert) return null;

    return h(
      'div',
      {
        className: 'idrok-cert-frame',
        'data-testid': 'certificate-preview',
      },
      h('div', { className: 'idrok-cert-watermark', 'aria-hidden': 'true' }),
      h('div', { className: 'idrok-cert-inner-border', 'aria-hidden': 'true' }),
      h('span', { className: 'idrok-cert-corner idrok-cert-corner--tl', 'aria-hidden': 'true' }),
      h('span', { className: 'idrok-cert-corner idrok-cert-corner--tr', 'aria-hidden': 'true' }),
      h('span', { className: 'idrok-cert-corner idrok-cert-corner--bl', 'aria-hidden': 'true' }),
      h('span', { className: 'idrok-cert-corner idrok-cert-corner--br', 'aria-hidden': 'true' }),

      h(
        'div',
        { className: 'idrok-cert-content' },
        h('span', { className: 'idrok-cert-academy-pill' }, 'IDROK AKADEMIYA'),
        h('h4', { className: 'idrok-cert-heading' }, 'SERTIFIKAT'),
        h('p', { className: 'idrok-cert-subtitle' }, 'RASMIY MUVAFFAQIYAT HUJJATI'),
        h('div', { className: 'idrok-cert-divider-blue' }),
        h(
          'p',
          { className: 'idrok-cert-lead' },
          'Ushbu sertifikat quyidagi o‘quvchiga tantanali ravishda topshiriladi:'
        ),
        h('p', { className: 'idrok-cert-recipient' }, cert.recipientName),
        h('div', { className: 'idrok-cert-divider-gold' }),
        h(
          'p',
          { className: 'idrok-cert-lead' },
          'quyidagi yo‘nalish va amaliy dasturni muvaffaqiyatli o‘zlashtirgani uchun:'
        ),
        h(
          'div',
          { className: 'idrok-cert-course-plaque' },
          h('p', { className: 'idrok-cert-course-title' }, cert.title)
        ),
        h(
          'p',
          { className: 'idrok-cert-meta-line' },
          `Yo‘nalish: ${cert.category || 'Dasturlash'} • Holati: ${cert.status} • Natija: ${cert.grade || cert.progress + '%'}`
        ),

        h(
          'div',
          { className: 'idrok-cert-footer' },
          h(
            'div',
            null,
            h('p', { className: 'idrok-cert-serial-label' }, 'Sertifikat raqami'),
            h('p', { className: 'idrok-cert-serial-val' }, cert.serialId),
            h('p', { className: 'idrok-cert-date' }, `Berilgan sana: ${cert.issuedDate || cert.date}`)
          ),
          h(
            'div',
            { className: 'idrok-cert-seal' },
            h('span', { className: 'idrok-cert-seal-top' }, 'IDROK'),
            h('span', { className: 'idrok-cert-seal-bot' }, 'TASDIQLANDI')
          ),
          h(
            'div',
            { className: 'idrok-cert-owner-wrap' },
            h('div', { className: 'idrok-cert-owner-line' }),
            h(
              'p',
              { className: 'idrok-cert-owner-credit' },
              `Sayt egasi: ${cert.ownerName || 'Xurramov Nurislom'}`
            )
          )
        )
      )
    );
  }

  function CertificateShowcase(props) {
    const {
      React,
      certificates = [],
      selectedId,
      onSelect,
      userName,
      onToast,
      onExploreCourses,
      compact = false,
    } = props;
    const h = React.createElement;
    const activeCert =
      certificates.find((c) => c.id === selectedId) ||
      certificates.find((c) => c.progress >= 100) ||
      certificates[0] ||
      null;

    return h(
      'div',
      { className: compact ? 'idrok-cert-shell' : 'idrok-cert-shell idrok-cert-shell--modal' },
      h(
        'div',
        { className: 'idrok-cert-topbar' },
        h(
          'p',
          { className: 'idrok-cert-account' },
          'Hisob: ',
          h('b', null, userName),
          ` • ${certificates.length} ta sertifikat`
        ),
        activeCert &&
          h(
            'span',
            { className: 'idrok-cert-verified-pill' },
            activeCert.progress >= 100 ? '✓ Rasmiy tasdiqlangan' : `${activeCert.progress}% jarayonda`
          )
      ),

      h(
        'div',
        { className: compact ? 'idrok-cert-list idrok-cert-list--compact' : 'idrok-cert-list' },
        certificates.map((cert) => {
          const isSelected = activeCert && activeCert.id === cert.id;
          return h(
            'button',
            {
              key: cert.id,
              type: 'button',
              onClick: () => onSelect && onSelect(cert.id),
              className: `idrok-cert-item${isSelected ? ' idrok-cert-item--active' : ''}`,
            },
            h(
              'span',
              {
                className: 'idrok-cert-item-icon',
                style: { backgroundColor: cert.color || '#2563EB' },
              },
              cert.emoji || '🏆'
            ),
            h(
              'span',
              { className: 'idrok-cert-item-meta' },
              h('span', { className: 'idrok-cert-item-title' }, cert.title),
              h('span', { className: 'idrok-cert-item-sub' }, `${cert.status} • ${cert.progress}%`)
            )
          );
        })
      ),

      activeCert &&
        h(
          'div',
          { className: 'idrok-cert-shell' },
          h(CertificateCardPreview, { React, cert: activeCert }),
          h(
            'div',
            { className: 'idrok-cert-actions' },
            h(
              'button',
              {
                type: 'button',
                onClick: () => downloadCertificatePng(activeCert, onToast),
                className: 'idrok-cert-btn-primary',
              },
              '⬇ Yuklab olish (PNG)'
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: () => downloadCertificateSvg(activeCert, onToast),
                className: 'idrok-cert-btn-secondary',
              },
              'SVG yuklash'
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: () => printCertificate(activeCert, onToast),
                className: 'idrok-cert-btn-secondary',
              },
              '🖨 Chop etish / PDF'
            )
          )
        ),

      onExploreCourses &&
        h(
          'button',
          {
            type: 'button',
            onClick: onExploreCourses,
            className: 'idrok-cert-btn-explore',
          },
          'Yangi sertifikat uchun o‘qish'
        )
    );
  }

  function EnhancedControlPanel(props) {
    const { React, state, actions, uiClasses } = props;
    const h = React.createElement;
    const {
      activeTab,
      notice,
      users,
      adminMap,
      searchUser,
      selectedUserId,
      xpDelta,
      siteDraft,
      builtInCourses,
      customCourses,
      hiddenCourses,
      premiumRequests,
      pendingCount,
      chatMessages,
      chatBlockedAuthors,
      pinnedChatIds,
      headerGradient,
      currentUser,
    } = state;

    const { Bt, et, J } = uiClasses;

    const [newUser, setNewUser] = React.useState({
      name: '',
      login: '',
      password: '',
      role: 'Student',
      xp: 0,
      premium: false,
      isAdmin: false,
    });
    const [editUserDraft, setEditUserDraft] = React.useState(null);
    const [newCourse, setNewCourse] = React.useState({
      title: '',
      category: 'Frontend',
      price: 'Bepul',
      mentor: 'Xurramov Nurislom',
      duration: '12 soat',
      desc: 'IDROK Boshqaruv panelidan qo‘shilgan amaliy kurs.',
    });
    const [editingCourseId, setEditingCourseId] = React.useState(null);
    const [courseDraft, setCourseDraft] = React.useState({});
    const [newCert, setNewCert] = React.useState({
      targetLogin: '*',
      title: '',
      category: 'Frontend',
      grade: 'A+ (100%)',
      ownerName: siteDraft.ownerName || 'Xurramov Nurislom',
    });

    const tabs = [
      { id: 'users', label: 'Foydalanuvchilar' },
      { id: 'courses', label: 'Kurslar (100%)' },
      { id: 'admin', label: 'Sayt & Huquq' },
      { id: 'certs', label: 'Sertifikatlar' },
      { id: 'decor', label: 'Bezak & Anim' },
      { id: 'chat', label: 'Chat moderatsiya' },
      { id: 'premium', label: `Premium & Zaxira${pendingCount ? ` (${pendingCount})` : ''}` },
    ];

    const filteredUsers = users.filter((u) =>
      `${u.login || ''} ${u.name || ''} ${u.role || ''}`.toLowerCase().includes((searchUser || '').trim().toLowerCase())
    );

    const allCourses = [...builtInCourses, ...customCourses];
    const overrides = siteDraft.courseOverrides || {};
    const customCerts = Array.isArray(siteDraft.customCertificates) ? siteDraft.customCertificates : [];
    const hiddenSections = siteDraft.hiddenSections || {};

    return h(
      'div',
      {
        className: 'idrok-cp-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Boshqaruv paneli',
        onClick: actions.onClose,
      },
      h(
        'div',
        { className: 'idrok-cp-center' },
        h(
          'div',
          {
            className: `${et} control-panel idrok-cp-panel`,
            onClick: (e) => e.stopPropagation(),
          },
          // Header
          h(
            'div',
            { className: 'idrok-cp-header', style: { background: headerGradient } },
            h(
              'div',
              { style: { minWidth: 0 } },
              h(
                'div',
                { className: 'idrok-cp-pills' },
                h('span', { className: 'idrok-cp-pill-white' }, '⚙ Boshqaruv paneli'),
                h('span', { className: 'idrok-cp-pill-gold' }, '👑 100% To‘liq boshqaruv huquqi')
              ),
              h('h3', { className: 'idrok-cp-title' }, 'Super Admin Boshqaruv Paneli'),
              h(
                'p',
                { className: 'idrok-cp-sub' },
                `Faol hisob: ${currentUser?.login || 'Admin'} • Sayt matnlari, kurslar, foydalanuvchilar, sertifikatlar, chat va dizayn — 100% nazorat.`
              )
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: actions.onClose,
                className: 'idrok-cp-close',
                'aria-label': 'Yopish',
              },
              '✕'
            )
          ),

          // Tabs
          h(
            'div',
            { className: 'idrok-cp-tabs' },
            tabs.map((tab) =>
              h(
                'button',
                {
                  key: tab.id,
                  type: 'button',
                  onClick: () => actions.setTab(tab.id),
                  className: `control-tab idrok-cp-tab${activeTab === tab.id ? ' idrok-cp-tab--active' : ''}`,
                },
                tab.label
              )
            )
          ),

          notice && h('p', { className: 'idrok-cp-notice' }, notice),

          // Body
          h(
            'div',
            { className: 'idrok-cp-body' },

            // TAB 1: USERS
            activeTab === 'users' &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
                h(
                  'div',
                  { className: 'idrok-cp-stats' },
                  [
                    { label: 'Jami foydalanuvchi', value: users.length },
                    { label: 'Adminlar', value: users.filter((u) => adminMap[u.id] || u.role === 'Teacher' || u.role === 'Admin').length },
                    { label: 'Premium', value: users.filter((u) => u.premium).length },
                    { label: 'Bloklangan', value: users.filter((u) => u.blocked).length },
                  ].map((stat) =>
                    h(
                      'div',
                      { key: stat.label, className: 'idrok-cp-stat-card' },
                      h('p', { className: 'idrok-cp-stat-val' }, String(stat.value)),
                      h('p', { className: 'idrok-cp-stat-label' }, stat.label)
                    )
                  )
                ),

                h(
                  'div',
                  { className: 'idrok-cp-card' },
                  h('p', { className: 'idrok-cp-section-title' }, '+ Yangi foydalanuvchi qo‘shish'),
                  h(
                    'div',
                    { className: 'idrok-cp-grid-4' },
                    h('input', {
                      value: newUser.name,
                      onChange: (e) => setNewUser((s) => ({ ...s, name: e.target.value })),
                      placeholder: 'To‘liq ism',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h('input', {
                      value: newUser.login,
                      onChange: (e) => setNewUser((s) => ({ ...s, login: e.target.value })),
                      placeholder: 'Login',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h('input', {
                      value: newUser.password,
                      onChange: (e) => setNewUser((s) => ({ ...s, password: e.target.value })),
                      placeholder: 'Parol (min 6 belgi)',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h(
                      'select',
                      {
                        value: newUser.role,
                        onChange: (e) => setNewUser((s) => ({ ...s, role: e.target.value })),
                        className: `${Bt} control-input`,
                        style: { padding: '9px 12px', fontSize: '14px', background: '#0f172a', color: '#fff' },
                      },
                      h('option', { value: 'Student' }, 'Student'),
                      h('option', { value: 'Teacher' }, 'Teacher'),
                      h('option', { value: 'Admin' }, 'Admin')
                    )
                  ),
                  h(
                    'div',
                    { className: 'idrok-cp-row-between' },
                    h(
                      'div',
                      { className: 'idrok-cp-row' },
                      h(
                        'label',
                        { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: '#fff', cursor: 'pointer' } },
                        h('input', {
                          type: 'checkbox',
                          checked: newUser.premium,
                          onChange: (e) => setNewUser((s) => ({ ...s, premium: e.target.checked })),
                          style: { width: '16px', height: '16px', accentColor: '#2563EB' },
                        }),
                        'Premium'
                      ),
                      h(
                        'label',
                        { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: '#fff', cursor: 'pointer' } },
                        h('input', {
                          type: 'checkbox',
                          checked: newUser.isAdmin,
                          onChange: (e) => setNewUser((s) => ({ ...s, isAdmin: e.target.checked })),
                          style: { width: '16px', height: '16px', accentColor: '#2563EB' },
                        }),
                        '100% Admin huquqi'
                      )
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        onClick: async () => {
                          const ok = await actions.createUser(newUser);
                          if (ok) setNewUser({ name: '', login: '', password: '', role: 'Student', xp: 0, premium: false, isAdmin: false });
                        },
                        className: `${J}`,
                        style: { padding: '9px 18px', fontSize: '13px', cursor: 'pointer' },
                      },
                      'Foydalanuvchini yaratish'
                    )
                  )
                ),

                h('input', {
                  value: searchUser,
                  onChange: (e) => actions.setSearchUser(e.target.value),
                  placeholder: 'Foydalanuvchini qidiring (ism, login, rol)…',
                  className: `${Bt} control-input`,
                }),

                h(
                  'div',
                  { className: 'idrok-cp-grid-2' },
                  filteredUsers.map((u) => {
                    const isExpanded = selectedUserId === u.id;
                    const isEditing = editUserDraft && editUserDraft.id === u.id;
                    return h(
                      'div',
                      {
                        key: u.id,
                        className: `idrok-cp-card${isExpanded ? ' idrok-cp-card--active' : ''}`,
                      },
                      h(
                        'button',
                        {
                          type: 'button',
                          onClick: () => {
                            actions.selectUser(isExpanded ? null : u.id);
                            setEditUserDraft(null);
                          },
                          className: 'idrok-cp-user-btn',
                        },
                        h(
                          'span',
                          { className: 'idrok-cp-avatar' },
                          (u.name || u.login || 'U').slice(0, 2).toUpperCase()
                        ),
                        h(
                          'span',
                          { className: 'idrok-cp-user-info' },
                          h('span', { className: 'idrok-cp-user-name' }, u.name || u.login),
                          h(
                            'span',
                            { className: 'idrok-cp-user-meta' },
                            `@${u.login} • ${u.role || 'Student'} • XP ${u.xp || 0} • Lvl ${u.level || 1}${adminMap[u.id] ? ' • 🛡 Admin' : ''}${u.premium ? ' • 👑 Premium' : ''}${u.blocked ? ' • ⛔ Blok' : ''}`
                          )
                        ),
                        h('span', { className: 'idrok-cp-manage-pill' }, isExpanded ? 'Yopish ▴' : 'Boshqarish ▾')
                      ),
                      isExpanded &&
                        h(
                          'div',
                          { className: 'idrok-cp-subpanel' },
                          h(
                            'div',
                            { className: 'idrok-cp-row' },
                            h('input', {
                              type: 'number',
                              value: xpDelta,
                              onChange: (e) => actions.setXpDelta(Number(e.target.value) || 0),
                              className: `${Bt} control-input`,
                              style: { width: '92px', padding: '7px 10px', fontSize: '13px' },
                            }),
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.giveXp(u, xpDelta),
                                className: 'idrok-cp-btn idrok-cp-btn--white',
                              },
                              'XP qo‘shish'
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => setEditUserDraft(isEditing ? null : { ...u }),
                                className: 'idrok-cp-btn idrok-cp-btn--sky',
                              },
                              isEditing ? 'Yopish' : '✏ Ma’lumotlarni tahrirlash'
                            )
                          ),
                          isEditing &&
                            h(
                              'div',
                              { className: 'idrok-cp-editbox' },
                              h('input', {
                                value: editUserDraft.name || '',
                                onChange: (e) => setEditUserDraft((d) => ({ ...d, name: e.target.value })),
                                placeholder: 'Ism',
                                className: `${Bt} control-input`,
                                style: { padding: '7px 10px', fontSize: '13px' },
                              }),
                              h(
                                'div',
                                { className: 'idrok-cp-grid-2' },
                                h('input', {
                                  value: editUserDraft.login || '',
                                  onChange: (e) => setEditUserDraft((d) => ({ ...d, login: e.target.value })),
                                  placeholder: 'Login',
                                  className: `${Bt} control-input`,
                                  style: { padding: '7px 10px', fontSize: '13px' },
                                }),
                                h(
                                  'select',
                                  {
                                    value: editUserDraft.role || 'Student',
                                    onChange: (e) => setEditUserDraft((d) => ({ ...d, role: e.target.value })),
                                    className: `${Bt} control-input`,
                                    style: { padding: '7px 10px', fontSize: '13px', background: '#0f172a', color: '#fff' },
                                  },
                                  h('option', { value: 'Student' }, 'Student'),
                                  h('option', { value: 'Teacher' }, 'Teacher'),
                                  h('option', { value: 'Admin' }, 'Admin'),
                                  h('option', { value: 'Owner' }, 'Owner')
                                )
                              ),
                              h('input', {
                                value: editUserDraft.bio || '',
                                onChange: (e) => setEditUserDraft((d) => ({ ...d, bio: e.target.value })),
                                placeholder: 'Bio',
                                className: `${Bt} control-input`,
                                style: { padding: '7px 10px', fontSize: '13px' },
                              }),
                              h(
                                'button',
                                {
                                  type: 'button',
                                  onClick: async () => {
                                    await actions.updateUser(editUserDraft);
                                    setEditUserDraft(null);
                                  },
                                  className: `${J}`,
                                  style: { width: '100%', padding: '9px 14px', fontSize: '13px', cursor: 'pointer' },
                                },
                                'O‘zgarishlarni saqlash'
                              )
                            ),
                          h(
                            'div',
                            { className: 'idrok-cp-row' },
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.togglePremium(u),
                                className: 'idrok-cp-btn idrok-cp-btn--gold',
                              },
                              u.premium ? 'Premiumni olish' : 'Premium berish'
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.toggleAdmin(u),
                                className: 'idrok-cp-btn idrok-cp-btn--violet',
                              },
                              adminMap[u.id] ? 'Adminlikni olish' : '100% Admin berish'
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.toggleBlock(u),
                                className: 'idrok-cp-btn idrok-cp-btn--ghost',
                              },
                              u.blocked ? 'Blokdan chiqarish' : 'Bloklash'
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.resetPassword(u),
                                className: 'idrok-cp-btn idrok-cp-btn--ghost',
                              },
                              'Parol tiklash'
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.deleteUser(u),
                                className: 'idrok-cp-btn idrok-cp-btn--danger',
                              },
                              'O‘chirish'
                            )
                          )
                        )
                    );
                  })
                )
              ),

            // TAB 2: COURSES (100% Built-in + Custom)
            activeTab === 'courses' &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
                h(
                  'div',
                  { className: 'idrok-cp-card' },
                  h('p', { className: 'idrok-cp-section-title' }, '+ Yangi kurs qo‘shish'),
                  h(
                    'div',
                    { className: 'idrok-cp-grid-4' },
                    h('input', {
                      value: newCourse.title,
                      onChange: (e) => setNewCourse((s) => ({ ...s, title: e.target.value })),
                      placeholder: 'Kurs nomi',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h(
                      'select',
                      {
                        value: newCourse.category,
                        onChange: (e) => setNewCourse((s) => ({ ...s, category: e.target.value })),
                        className: `${Bt} control-input`,
                        style: { padding: '9px 12px', fontSize: '14px', background: '#0f172a', color: '#fff' },
                      },
                      h('option', null, 'Frontend'),
                      h('option', null, 'Backend'),
                      h('option', null, 'Python'),
                      h('option', null, 'Mobil'),
                      h('option', null, 'Fullstack')
                    ),
                    h('input', {
                      value: newCourse.price,
                      onChange: (e) => setNewCourse((s) => ({ ...s, price: e.target.value })),
                      placeholder: 'Narxi',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h('input', {
                      value: newCourse.mentor,
                      onChange: (e) => setNewCourse((s) => ({ ...s, mentor: e.target.value })),
                      placeholder: 'Mentor',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    })
                  ),
                  h('input', {
                    value: newCourse.desc,
                    onChange: (e) => setNewCourse((s) => ({ ...s, desc: e.target.value })),
                    placeholder: 'Kurs tavsifi',
                    className: `${Bt} control-input`,
                    style: { padding: '9px 12px', fontSize: '14px' },
                  }),
                  h(
                    'button',
                    {
                      type: 'button',
                      onClick: async () => {
                        const ok = await actions.addCourse(newCourse);
                        if (ok) {
                          setNewCourse({
                            title: '',
                            category: 'Frontend',
                            price: 'Bepul',
                            mentor: 'Xurramov Nurislom',
                            duration: '12 soat',
                            desc: 'IDROK Boshqaruv panelidan qo‘shilgan amaliy kurs.',
                          });
                        }
                      },
                      className: `${J}`,
                      style: { alignSelf: 'flex-start', padding: '10px 20px', fontSize: '14px', cursor: 'pointer' },
                    },
                    'Kursni qo‘shish'
                  )
                ),

                h(
                  'div',
                  { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
                  allCourses.map((c) => {
                    const ov = overrides[c.id] || {};
                    const effective = { ...c, ...ov };
                    const isHidden = hiddenCourses.includes(c.id);
                    const isCustom = customCourses.some((cc) => cc.id === c.id);
                    const isEditing = editingCourseId === c.id;
                    return h(
                      'div',
                      { key: c.id, className: 'idrok-cp-card' },
                      h(
                        'div',
                        { className: 'idrok-cp-row-between' },
                        h(
                          'div',
                          { className: 'idrok-cp-user-info' },
                          h('p', { className: 'idrok-cp-user-name' }, `${effective.title}${isHidden ? ' (Yashirilgan)' : ''}`),
                          h('p', { className: 'idrok-cp-user-meta' }, `${effective.category} • ${effective.mentor} • ${effective.price}`)
                        ),
                        h(
                          'div',
                          { className: 'idrok-cp-row' },
                          h(
                            'button',
                            {
                              type: 'button',
                              onClick: () => {
                                if (isEditing) {
                                  setEditingCourseId(null);
                                } else {
                                  setEditingCourseId(c.id);
                                  setCourseDraft({
                                    title: effective.title,
                                    category: effective.category,
                                    mentor: effective.mentor,
                                    duration: effective.duration,
                                    price: effective.price,
                                    desc: effective.desc,
                                  });
                                }
                              },
                              className: 'idrok-cp-btn idrok-cp-btn--sky',
                            },
                            isEditing ? 'Yopish' : '✏ Tahrirlash'
                          ),
                          h(
                            'button',
                            {
                              type: 'button',
                              onClick: () => actions.toggleHideCourse(c.id),
                              className: 'idrok-cp-btn idrok-cp-btn--ghost',
                            },
                            isHidden ? 'Ko‘rsatish' : 'Yashirish'
                          ),
                          isCustom &&
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.deleteCustomCourse(c.id),
                                className: 'idrok-cp-btn idrok-cp-btn--danger',
                              },
                              'O‘chirish'
                            )
                        )
                      ),
                      isEditing &&
                        h(
                          'div',
                          { className: 'idrok-cp-editbox' },
                          h(
                            'div',
                            { className: 'idrok-cp-grid-2' },
                            h('input', {
                              value: courseDraft.title || '',
                              onChange: (e) => setCourseDraft((d) => ({ ...d, title: e.target.value })),
                              placeholder: 'Kurs nomi',
                              className: `${Bt} control-input`,
                              style: { padding: '7px 10px', fontSize: '13px' },
                            }),
                            h('input', {
                              value: courseDraft.mentor || '',
                              onChange: (e) => setCourseDraft((d) => ({ ...d, mentor: e.target.value })),
                              placeholder: 'Mentor',
                              className: `${Bt} control-input`,
                              style: { padding: '7px 10px', fontSize: '13px' },
                            }),
                            h('input', {
                              value: courseDraft.price || '',
                              onChange: (e) => setCourseDraft((d) => ({ ...d, price: e.target.value })),
                              placeholder: 'Narxi',
                              className: `${Bt} control-input`,
                              style: { padding: '7px 10px', fontSize: '13px' },
                            }),
                            h('input', {
                              value: courseDraft.duration || '',
                              onChange: (e) => setCourseDraft((d) => ({ ...d, duration: e.target.value })),
                              placeholder: 'Davomiyligi',
                              className: `${Bt} control-input`,
                              style: { padding: '7px 10px', fontSize: '13px' },
                            })
                          ),
                          h('input', {
                            value: courseDraft.desc || '',
                            onChange: (e) => setCourseDraft((d) => ({ ...d, desc: e.target.value })),
                            placeholder: 'Tavsif',
                            className: `${Bt} control-input`,
                            style: { padding: '7px 10px', fontSize: '13px' },
                          }),
                          h(
                            'button',
                            {
                              type: 'button',
                              onClick: async () => {
                                await actions.saveCourseOverride(c.id, courseDraft);
                                setEditingCourseId(null);
                              },
                              className: `${J}`,
                              style: { width: '100%', padding: '9px 14px', fontSize: '13px', cursor: 'pointer' },
                            },
                            'Kurs o‘zgarishini saqlash'
                          )
                        )
                    );
                  })
                )
              ),

            // TAB 3: SITE CONTENT & 100% RIGHTS
            activeTab === 'admin' &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
                h(
                  'div',
                  { className: 'idrok-cp-grid-2' },
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, 'Hero — 1-qator'),
                    h('input', {
                      value: siteDraft.heroLine1,
                      onChange: (e) => actions.updateSiteDraft({ heroLine1: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  ),
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, 'Hero — 2-qator'),
                    h('input', {
                      value: siteDraft.heroLine2,
                      onChange: (e) => actions.updateSiteDraft({ heroLine2: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  )
                ),
                h(
                  'div',
                  null,
                  h('label', { className: 'idrok-cp-label' }, 'Hero tavsifi'),
                  h('input', {
                    value: siteDraft.heroSub,
                    onChange: (e) => actions.updateSiteDraft({ heroSub: e.target.value }),
                    className: `${Bt} control-input`,
                  })
                ),
                h(
                  'div',
                  { className: 'idrok-cp-grid-2' },
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, 'Kurslar sarlavhasi'),
                    h('input', {
                      value: siteDraft.coursesTitle,
                      onChange: (e) => actions.updateSiteDraft({ coursesTitle: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  ),
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, 'Premium sarlavhasi'),
                    h('input', {
                      value: siteDraft.premiumTitle,
                      onChange: (e) => actions.updateSiteDraft({ premiumTitle: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  )
                ),
                h(
                  'div',
                  { className: 'idrok-cp-grid-2' },
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, 'E’lon / banner'),
                    h('input', {
                      value: siteDraft.announcement,
                      onChange: (e) => actions.updateSiteDraft({ announcement: e.target.value }),
                      placeholder: 'Masalan: Yangi kurs ochildi!',
                      className: `${Bt} control-input`,
                    })
                  ),
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, 'Sertifikatdagi sayt egasi'),
                    h('input', {
                      value: siteDraft.ownerName || 'Xurramov Nurislom',
                      onChange: (e) => actions.updateSiteDraft({ ownerName: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  )
                ),
                h(
                  'div',
                  { className: 'idrok-cp-grid-3' },
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, '1 oylik narx'),
                    h('input', {
                      value: siteDraft.priceMonthly,
                      onChange: (e) => actions.updateSiteDraft({ priceMonthly: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  ),
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, '3 oylik narx'),
                    h('input', {
                      value: siteDraft.priceQuarterly,
                      onChange: (e) => actions.updateSiteDraft({ priceQuarterly: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  ),
                  h(
                    'div',
                    null,
                    h('label', { className: 'idrok-cp-label' }, '1 yillik narx'),
                    h('input', {
                      value: siteDraft.priceYearly,
                      onChange: (e) => actions.updateSiteDraft({ priceYearly: e.target.value }),
                      className: `${Bt} control-input`,
                    })
                  )
                ),
                h(
                  'div',
                  { className: 'idrok-cp-grid-2' },
                  h(
                    'label',
                    { className: 'idrok-cp-toggle-card idrok-cp-toggle-card--gold' },
                    '👑 Barcha kirganlar uchun 100% Boshqaruv huquqi',
                    h('input', {
                      type: 'checkbox',
                      checked: siteDraft.openAdminAccess !== false,
                      onChange: (e) => actions.updateSiteDraft({ openAdminAccess: e.target.checked }),
                      style: { width: '18px', height: '18px', accentColor: '#F59E0B' },
                    })
                  ),
                  [
                    { k: 'courses', l: 'Kurslar bo‘limini yashirish' },
                    { k: 'playground', l: 'Kod maydonini yashirish' },
                    { k: 'community', l: 'Hamjamiyatni yashirish' },
                    { k: 'premium', l: 'Premium bo‘limini yashirish' },
                  ].map((sec) =>
                    h(
                      'label',
                      { key: sec.k, className: 'idrok-cp-toggle-card' },
                      sec.l,
                      h('input', {
                        type: 'checkbox',
                        checked: !!hiddenSections[sec.k],
                        onChange: (e) =>
                          actions.updateSiteDraft({
                            hiddenSections: { ...hiddenSections, [sec.k]: e.target.checked },
                          }),
                        style: { width: '18px', height: '18px', accentColor: '#2563EB' },
                      })
                    )
                  )
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => actions.saveSiteSettings(siteDraft),
                    className: `${J}`,
                    style: { width: '100%', padding: '12px 18px', fontSize: '15px', cursor: 'pointer' },
                  },
                  'Barcha sayt sozlamalarini saqlash'
                )
              ),

            // TAB 4: CERTIFICATES MANAGEMENT
            activeTab === 'certs' &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
                h(
                  'div',
                  { className: 'idrok-cp-card' },
                  h('p', { className: 'idrok-cp-section-title' }, '🏆 Yangi rasmiy sertifikat chiqarish'),
                  h(
                    'div',
                    { className: 'idrok-cp-grid-2' },
                    h('input', {
                      value: newCert.title,
                      onChange: (e) => setNewCert((s) => ({ ...s, title: e.target.value })),
                      placeholder: 'Sertifikat / Kurs nomi (masalan: Fullstack Pro)',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h('input', {
                      value: newCert.targetLogin,
                      onChange: (e) => setNewCert((s) => ({ ...s, targetLogin: e.target.value })),
                      placeholder: 'Foydalanuvchi logini (* = barcha uchun)',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h('input', {
                      value: newCert.category,
                      onChange: (e) => setNewCert((s) => ({ ...s, category: e.target.value })),
                      placeholder: 'Yo‘nalish',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    }),
                    h('input', {
                      value: newCert.grade,
                      onChange: (e) => setNewCert((s) => ({ ...s, grade: e.target.value })),
                      placeholder: 'Natija (masalan: A+ 100%)',
                      className: `${Bt} control-input`,
                      style: { padding: '9px 12px', fontSize: '14px' },
                    })
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      onClick: async () => {
                        if (!newCert.title.trim()) return;
                        await actions.issueCertificate({
                          ...newCert,
                          id: `cert-admin-${Date.now()}`,
                          ownerName: siteDraft.ownerName || 'Xurramov Nurislom',
                        });
                        setNewCert((s) => ({ ...s, title: '' }));
                      },
                      className: `${J}`,
                      style: { alignSelf: 'flex-start', padding: '10px 20px', fontSize: '14px', cursor: 'pointer' },
                    },
                    'Sertifikat chiqarish va saqlash'
                  )
                ),
                h(
                  'div',
                  { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
                  customCerts.length === 0
                    ? h('div', { className: 'idrok-cp-card' }, h('p', { className: 'idrok-cp-user-meta' }, 'Hali qo‘shimcha maxsus sertifikat chiqarilmagan.'))
                    : customCerts.map((c) =>
                        h(
                          'div',
                          { key: c.id, className: 'idrok-cp-card' },
                          h(
                            'div',
                            { className: 'idrok-cp-row-between' },
                            h(
                              'div',
                              null,
                              h('p', { className: 'idrok-cp-user-name' }, c.title),
                              h('p', { className: 'idrok-cp-user-meta' }, `Kimga: ${c.targetLogin || '*'} • ${c.category} • ${c.grade}`)
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                onClick: () => actions.deleteIssuedCertificate(c.id),
                                className: 'idrok-cp-btn idrok-cp-btn--danger',
                              },
                              'O‘chirish'
                            )
                          )
                        )
                      )
                )
              ),

            // TAB 5: DECOR & ANIMATIONS
            activeTab === 'decor' &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
                h(
                  'div',
                  { className: 'idrok-cp-grid-2' },
                  [
                    { k: 'decorStars', l: 'Yulduzlar' },
                    { k: 'decorFog', l: 'Tuman / porlash' },
                    { k: 'decorOrbs', l: 'Rangli sharlar' },
                    { k: 'animFloat', l: 'Suzish animatsiyasi' },
                    { k: 'animGlow', l: 'Porlash (glow)' },
                    { k: 'animCrown', l: 'Toj suzishi' },
                    { k: 'animCode', l: 'Kod harfma-harf' },
                    { k: 'animGold', l: 'Oltin zarralar' },
                  ].map((item) =>
                    h(
                      'label',
                      { key: item.k, className: 'idrok-cp-toggle-card' },
                      item.l,
                      h('input', {
                        type: 'checkbox',
                        checked: !!siteDraft[item.k],
                        onChange: (e) => actions.updateSiteDraft({ [item.k]: e.target.checked }),
                        style: { width: '18px', height: '18px', accentColor: '#2563EB' },
                      })
                    )
                  )
                ),
                h(
                  'div',
                  { className: 'idrok-cp-grid-2' },
                  [
                    { k: 'decorGlow', l: 'Glow kuchi', min: 0, max: 2, step: 0.1, fmt: (v) => `${Math.round(v * 100)}%` },
                    { k: 'cardRadius', l: 'Cards radius', min: 8, max: 32, step: 1, fmt: (v) => `${v}px` },
                    { k: 'stickerScale', l: 'Stiker o‘lchami', min: 0.8, max: 1.3, step: 0.05, fmt: (v) => `${Math.round(v * 100)}%` },
                    { k: 'animSpeed', l: 'Animatsiya tezligi', min: 0.5, max: 2, step: 0.1, fmt: (v) => `${Number(v).toFixed(1)}×` },
                  ].map((sl) =>
                    h(
                      'div',
                      { key: sl.k, className: 'idrok-cp-card' },
                      h(
                        'div',
                        { className: 'idrok-cp-row-between', style: { fontSize: '13px', fontWeight: 700, color: '#fff' } },
                        h('span', null, sl.l),
                        h('span', null, sl.fmt(siteDraft[sl.k]))
                      ),
                      h('input', {
                        type: 'range',
                        min: sl.min,
                        max: sl.max,
                        step: sl.step,
                        value: siteDraft[sl.k],
                        onChange: (e) => actions.updateSiteDraft({ [sl.k]: Number(e.target.value) }),
                        style: { width: '100%', accentColor: '#2563EB' },
                      })
                    )
                  )
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => actions.saveSiteSettings(siteDraft),
                    className: `${J}`,
                    style: { width: '100%', padding: '12px 18px', fontSize: '15px', cursor: 'pointer' },
                  },
                  'Bezak va animatsiyalarni saqlash'
                )
              ),

            // TAB 6: CHAT MODERATION
            activeTab === 'chat' &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
                h(
                  'p',
                  { className: 'idrok-cp-user-meta' },
                  `Jami xabarlar: ${chatMessages.length} • Bloklangan mualliflar: ${chatBlockedAuthors.length}`
                ),
                chatBlockedAuthors.length > 0 &&
                  h(
                    'div',
                    { className: 'idrok-cp-row' },
                    chatBlockedAuthors.map((author) =>
                      h(
                        'button',
                        {
                          key: author,
                          type: 'button',
                          onClick: () => actions.toggleBlockAuthor(author),
                          className: 'idrok-cp-btn idrok-cp-btn--danger',
                        },
                        `Blokdan chiqarish: ${author}`
                      )
                    )
                  ),
                chatMessages.length === 0
                  ? h('div', { className: 'idrok-cp-card' }, h('p', { className: 'idrok-cp-user-meta' }, 'Hozircha chatda xabarlar yo‘q.'))
                  : h(
                      'div',
                      { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
                      chatMessages.map((msg) => {
                        const isPinned = pinnedChatIds.includes(msg.id);
                        return h(
                          'div',
                          { key: msg.id, className: 'idrok-cp-card' },
                          h(
                            'div',
                            { className: 'idrok-cp-row-between' },
                            h(
                              'div',
                              { className: 'idrok-cp-user-info' },
                              h('p', { className: 'idrok-cp-user-name' }, `${msg.author} (${msg.channel})${isPinned ? ' • 📌 Qadalgan' : ''}`),
                              h('p', { className: 'idrok-cp-user-meta', style: { color: '#e2e8f0' } }, msg.text)
                            ),
                            h(
                              'div',
                              { className: 'idrok-cp-row' },
                              h(
                                'button',
                                {
                                  type: 'button',
                                  onClick: () => actions.togglePinMessage(msg.id),
                                  className: 'idrok-cp-btn idrok-cp-btn--amber-soft',
                                },
                                isPinned ? 'Yechish' : 'Qadash'
                              ),
                              h(
                                'button',
                                {
                                  type: 'button',
                                  onClick: () => actions.toggleBlockAuthor(msg.author),
                                  className: 'idrok-cp-btn idrok-cp-btn--ghost',
                                },
                                chatBlockedAuthors.includes(msg.author) ? 'Blokdan ochish' : 'Muallifni bloklash'
                              ),
                              h(
                                'button',
                                {
                                  type: 'button',
                                  onClick: () => actions.deleteChatMessage(msg.id),
                                  className: 'idrok-cp-btn idrok-cp-btn--danger',
                                },
                                'O‘chirish'
                              )
                            )
                          )
                        );
                      })
                    )
              ),

            // TAB 7: PREMIUM & BACKUP / RESET
            activeTab === 'premium' &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
                h(
                  'div',
                  { className: 'idrok-cp-card' },
                  h('p', { className: 'idrok-cp-section-title' }, '💾 100% Tizim zaxirasi va Tiklash'),
                  h(
                    'div',
                    { className: 'idrok-cp-row' },
                    h(
                      'button',
                      {
                        type: 'button',
                        onClick: () => {
                          const payload = actions.exportBackupPayload();
                          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                          triggerBlobDownload(`idrok-backup-${new Date().toISOString().slice(0, 10)}.json`, blob);
                        },
                        className: `${J}`,
                        style: { padding: '9px 16px', fontSize: '13px', cursor: 'pointer' },
                      },
                      '⬇ Zaxira yuklab olish (JSON)'
                    ),
                    h(
                      'label',
                      { className: 'idrok-cp-btn idrok-cp-btn--ghost', style: { padding: '9px 16px', fontSize: '13px' } },
                      '⬆ Zaxiradan tiklash',
                      h('input', {
                        type: 'file',
                        accept: '.json,application/json',
                        className: 'sr-only',
                        onChange: async (e) => {
                          const file = e.target.files && e.target.files[0];
                          if (!file) return;
                          const text = await file.text();
                          await actions.importBackupPayload(text);
                          e.target.value = '';
                        },
                      })
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        onClick: actions.resetFactorySettings,
                        className: 'idrok-cp-btn idrok-cp-btn--danger',
                        style: { padding: '9px 16px', fontSize: '13px' },
                      },
                      '↺ Standart holatga qaytarish'
                    )
                  )
                ),

                h('p', { className: 'idrok-cp-section-title' }, '👑 Premium so‘rovlari'),
                premiumRequests.length === 0
                  ? h('div', { className: 'idrok-cp-card' }, h('p', { className: 'idrok-cp-user-meta' }, 'Hozircha so‘rov yo‘q.'))
                  : premiumRequests.map((req) =>
                      h(
                        'div',
                        { key: req.id, className: 'idrok-cp-card' },
                        h(
                          'div',
                          { className: 'idrok-cp-row-between' },
                          h(
                            'div',
                            { className: 'idrok-cp-user-info' },
                            h('p', { className: 'idrok-cp-user-name' }, req.name && req.name !== req.login ? `${req.name} (${req.login})` : req.login),
                            h('p', { className: 'idrok-cp-user-meta' }, `${req.planTitle} — ${req.price}`)
                          ),
                          h(
                            'span',
                            {
                              className: `idrok-cp-btn ${
                                req.status === 'pending'
                                  ? 'idrok-cp-btn--amber-soft'
                                  : req.status === 'approved'
                                  ? 'idrok-cp-btn--emerald'
                                  : 'idrok-cp-btn--danger'
                              }`,
                            },
                            req.status === 'pending' ? 'Kutilmoqda' : req.status === 'approved' ? 'Tasdiqlangan' : 'Rad etilgan'
                          ),
                          h(
                            'div',
                            { className: 'idrok-cp-row' },
                            req.status !== 'approved' &&
                              h(
                                'button',
                                {
                                  type: 'button',
                                  onClick: () => actions.decidePremium(req, 'approved'),
                                  className: 'idrok-cp-btn idrok-cp-btn--emerald',
                                },
                                'Tasdiqlash'
                              ),
                            req.status !== 'rejected' &&
                              h(
                                'button',
                                {
                                  type: 'button',
                                  onClick: () => actions.decidePremium(req, 'rejected'),
                                  className: 'idrok-cp-btn idrok-cp-btn--danger',
                                },
                                req.status === 'approved' ? 'Bekor qilish' : 'Rad etish'
                              )
                          )
                        )
                      )
                    )
              )
          )
        )
      )
    );
  }

  root.IDROK_UI = {
    CertificateShowcase,
    CertificateCardPreview,
    EnhancedControlPanel,
    downloadCertificatePng,
    downloadCertificateSvg,
    printCertificate,
  };
})(typeof window !== 'undefined' ? window : globalThis);
