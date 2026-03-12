const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const MESSAGES_FILE = path.join(__dirname, 'messages.json');
const ADMIN_PASSWORD = 'afshan123'; // Change this to your own password

function loadMessages() {
  if (!fs.existsSync(MESSAGES_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8')); }
  catch { return []; }
}

function saveMessages(messages) {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'All fields required' });
  const messages = loadMessages();
  messages.push({ id: Date.now(), name, email, message, timestamp: new Date().toLocaleString() });
  saveMessages(messages);
  console.log(`New message from: ${name} <${email}>`);
  res.json({ success: true });
});

app.get('/admin', (req, res) => {
  const { password } = req.query;
  if (password !== ADMIN_PASSWORD) {
    return res.send(`<!DOCTYPE html><html><head><title>Admin Login</title>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600&display=swap" rel="stylesheet">
      <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DM Sans',sans-serif;background:#050a14;color:#e8f0fe;display:flex;align-items:center;justify-content:center;min-height:100vh}.box{background:#0d1626;border:1px solid rgba(99,179,255,0.12);border-radius:20px;padding:2.5rem;width:100%;max-width:380px;text-align:center}h2{font-size:1.5rem;margin-bottom:0.5rem}p{color:#7a93b8;font-size:0.9rem;margin-bottom:2rem}input{width:100%;background:#111e33;color:#e8f0fe;border:1px solid rgba(99,179,255,0.2);border-radius:10px;padding:0.85rem 1.25rem;font-size:0.95rem;outline:none;margin-bottom:1rem;font-family:'DM Sans',sans-serif}input:focus{border-color:#4fa3e8}button{width:100%;background:linear-gradient(135deg,#4fa3e8,#2d7fd4);color:#fff;border:none;border-radius:10px;padding:0.85rem;font-size:0.95rem;font-weight:600;cursor:pointer}.error{color:#f87171;font-size:0.85rem;margin-top:1rem}</style>
      </head><body><div class="box"><h2>🔐 Admin Login</h2><p>Enter password to view messages</p>
      <form onsubmit="login(event)"><input type="password" id="pwd" placeholder="Enter password" required/>
      <button type="submit">Login</button>${req.query.password ? '<p class="error">Wrong password.</p>' : ''}</form></div>
      <script>function login(e){e.preventDefault();window.location.href='/admin?password='+document.getElementById('pwd').value}</script>
      </body></html>`);
  }

  const messages = loadMessages();
  const rows = messages.length === 0
    ? `<tr><td colspan="4" style="text-align:center;color:#7a93b8;padding:3rem">No messages yet</td></tr>`
    : [...messages].reverse().map(m => `<tr><td>${m.timestamp}</td><td>${m.name}</td><td><a href="mailto:${m.email}">${m.email}</a></td><td>${m.message}</td></tr>`).join('');

  res.send(`<!DOCTYPE html><html><head><title>Admin - Messages</title>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DM Sans',sans-serif;background:#050a14;color:#e8f0fe;padding:2rem}.header{display:flex;align-items:center;justify-content:space-between;margin-bottom:2rem}h1{font-size:1.8rem}.badge{background:rgba(52,211,153,0.1);color:#34d399;border:1px solid rgba(52,211,153,0.3);padding:0.3rem 0.8rem;border-radius:100px;font-size:0.8rem;font-weight:600;margin-left:1rem}.logout{color:#7a93b8;font-size:0.85rem;text-decoration:none}table{width:100%;border-collapse:collapse;background:#0d1626;border-radius:16px;overflow:hidden;border:1px solid rgba(99,179,255,0.12)}th{background:#111e33;padding:1rem 1.25rem;text-align:left;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.08em;color:#7a93b8}td{padding:1rem 1.25rem;border-top:1px solid rgba(99,179,255,0.08);font-size:0.9rem;vertical-align:top}tr:hover td{background:rgba(79,163,232,0.04)}td:first-child{color:#7a93b8;font-size:0.8rem;white-space:nowrap}td:nth-child(2){font-weight:600}a{color:#4fa3e8;text-decoration:none}td:last-child{max-width:400px;line-height:1.6;color:#b0c4de}</style>
    </head><body>
    <div class="header"><h1>📬 Messages <span class="badge">${messages.length} total</span></h1><a class="logout" href="/admin">← Logout</a></div>
    <table><thead><tr><th>Time</th><th>Name</th><th>Email</th><th>Message</th></tr></thead>
    <tbody>${rows}</tbody></table>
    </body></html>`);
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = 8080;
app.listen(PORT, () => console.log(`Portfolio running at http://localhost:${PORT}`));