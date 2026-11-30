const fs = require('fs');
const path = require('path');

function hashPassword(t) {
  let a = 2166136261;
  let r = 16777619;
  const s = String(t || '');
  for (let e = 0; e < s.length; e++) {
    const i = s.charCodeAt(e);
    a ^= i;
    a = Math.imul(a, 16777619);
    r ^= i;
    r = Math.imul(r, 16777619);
  }
  return `${(a >>> 0).toString(16).padStart(8, '0')}-${(r >>> 0).toString(16).padStart(8, '0')}-${s.length}`;
}

function createSeedData() {
  const now = new Date().toISOString();
  return {
    idrok_registration: [
      {
        id: 'user-nurislom',
        value: {
          login: 'Nurislom',
          role: 'Teacher',
          passwordHash: hashPassword('123456'),
          name: 'Xurramov Nurislom',
          bio: 'IDROK platformasi asoschisi va sayt egasi.',
          avatar: 'nx',
          xp: 4850,
          level: 10,
          premium: true,
          blocked: false,
          registered_at: now,
        },
        created_at: now,
        updated_at: now,
      },
      {
        id: 'user-aziza',
        value: {
          login: 'aziza_dev',
          role: 'Student',
          passwordHash: hashPassword('123456'),
          name: 'Aziza Alimova',
          bio: 'Frontend va React yo‘nalishida o‘rganaman.',
          avatar: 'nx',
          xp: 1620,
          level: 4,
          premium: true,
          blocked: false,
          registered_at: now,
        },
        created_at: now,
        updated_at: now,
      },
      {
        id: 'user-dilshod',
        value: {
          login: 'dilshod_py',
          role: 'Student',
          passwordHash: hashPassword('123456'),
          name: 'Dilshodbek Karimov',
          bio: 'Python va backend dasturlash.',
          avatar: 'nx',
          xp: 980,
          level: 2,
          premium: false,
          blocked: false,
          registered_at: now,
        },
        created_at: now,
        updated_at: now,
      },
    ],
    idrok_admin_data: [
      {
        id: 'idrok-admin-data-v1',
        value: {
          adminMap: { 'user-nurislom': true },
          hiddenCourses: [],
          chatBlockedAuthors: [],
          pinnedChatIds: [],
          updated_at: now,
        },
        created_at: now,
        updated_at: now,
      },
    ],
  };
}

function createRecordsStore(dbFilePath) {
  let state = null;

  function load() {
    if (state) return state;
    if (dbFilePath && fs.existsSync(dbFilePath)) {
      try {
        const raw = fs.readFileSync(dbFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state = parsed;
          return state;
        }
      } catch {
        // Fallback to seed data if corrupt
      }
    }
    state = createSeedData();
    persist();
    return state;
  }

  function persist() {
    if (!dbFilePath || !state) return;
    try {
      const dir = path.dirname(dbFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(dbFilePath, JSON.stringify(state, null, 2), 'utf8');
    } catch {
      // Ignore write failures on read-only paths
    }
  }

  function execute(action, args = {}) {
    const db = load();
    const collection = String(args.collection || '').trim();
    if (!collection) {
      throw new Error('Collection nomi ko‘rsatilmagan');
    }
    if (!Array.isArray(db[collection])) {
      db[collection] = [];
    }
    const list = db[collection];
    const now = new Date().toISOString();

    if (action === 'records.list') {
      return { records: list };
    }

    if (action === 'records.create') {
      if (args.idempotency_key) {
        const existing = list.find((r) => r.idempotency_key === args.idempotency_key || r.id === args.idempotency_key);
        if (existing) {
          return existing;
        }
      }
      const id =
        args.id ||
        args.idempotency_key ||
        `${collection}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
      const record = {
        id,
        idempotency_key: args.idempotency_key || undefined,
        value: args.value && typeof args.value === 'object' ? args.value : {},
        created_at: now,
        updated_at: now,
      };
      list.push(record);
      persist();
      return record;
    }

    if (action === 'records.replace') {
      const idx = list.findIndex((r) => r.id === args.id);
      if (idx === -1) {
        const record = {
          id: args.id || `${collection}-${Date.now()}`,
          value: args.value && typeof args.value === 'object' ? args.value : {},
          created_at: now,
          updated_at: now,
        };
        list.push(record);
        persist();
        return record;
      }
      list[idx] = {
        ...list[idx],
        value: args.value && typeof args.value === 'object' ? args.value : {},
        updated_at: now,
      };
      persist();
      return list[idx];
    }

    if (action === 'records.delete') {
      const idx = list.findIndex((r) => r.id === args.id);
      if (idx !== -1) {
        list.splice(idx, 1);
        persist();
      }
      return { deleted: true, id: args.id };
    }

    throw new Error(`Noma'lum amal: ${action}`);
  }

  return { execute, hashPassword };
}

module.exports = { createRecordsStore, hashPassword };
