const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3000;

const db = new sqlite3.Database('database/temp_backup.db');

app.use(express.static(__dirname));

app.get('/data', (req, res) => {
  db.all('SELECT id, nfc_index FROM nfc_snapshots', [], (err, rows) => {
    if (err) {
      res.status(500).send(err.message);
      return;
    }
    res.json(rows);
  });
});

app.get('/composition', (req, res) => {
  res.sendFile(path.join(__dirname, 'composition.html'));
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
