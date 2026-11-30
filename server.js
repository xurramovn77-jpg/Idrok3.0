const express = require('express');
const path = require('path');
const { createRecordsStore } = require('./lib/records-store');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ENTRY_FILE = path.join(__dirname, 'IDROK.html');
const DB_FILE = path.join(__dirname, '.idrok-db.json');

const recordsStore = createRecordsStore(DB_FILE);

app.use(express.json({ limit: '4mb' }));

app.post('/actions', (req, res) => {
  try {
    const { action, args } = req.body || {};
    if (!action || typeof action !== 'string') {
      return res.status(400).json({ error: 'Noto‘g‘ri so‘rov: action ko‘rsatilmagan' });
    }
    const data = recordsStore.execute(action, args || {});
    return res.json({ data });
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Xatolik yuz berdi' });
  }
});

app.use('/lib', express.static(path.join(__dirname, 'lib')));
app.use(express.static(__dirname, { index: 'IDROK.html' }));

app.get('/', (req, res, next) => {
  res.sendFile(ENTRY_FILE, (err) => {
    if (err) next(err);
  });
});

app.use((req, res, next) => {
  res.sendFile(ENTRY_FILE, (err) => {
    if (err) next(err);
  });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
