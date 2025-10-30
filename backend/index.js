const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const historyPath = path.join(__dirname, 'history.json');

app.use(cors());
app.use(express.json());

// API routes
function readHistory() {
  if (!fs.existsSync(historyPath)) return [];
  try {
    const data = fs.readFileSync(historyPath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Read error:', err);
    return [];
  }
}
function writeHistory(history) {
  try {
    fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
  } catch (err) {
    console.error('Write error:', err);
    throw err;
  }
}
app.get('/api/history', (req, res) => {
  res.json(readHistory());
});
app.post('/api/history', (req, res) => {
  const { operation, result } = req.body;
  if (!operation || !result) return res.status(400).json({ error: 'Missing operation or result' });
  const history = readHistory();
  const entry = { operation, result, time: new Date().toISOString() };
  history.push(entry);
  try {
    writeHistory(history);
    res.json({ success: true, entry });
  } catch {
    res.status(500).json({ error: 'Unable to save history' });
  }
});
// THIS SERVES THE FRONTEND FILE
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});
app.listen(5000, () => {
  console.log('Backend running on http://localhost:5000');
});
