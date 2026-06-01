// ===== Verdant Frontend Dev Server - server.js =====
const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// ===== Middleware =====
app.use(cors());

// ===== Serve HTML Files (ROUTES BEFORE STATIC MIDDLEWARE) =====
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/index.html'));
});

app.get('/inventory.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/inventory.html'));
});

app.get('/fields.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/fields.html'));
});

app.get('/equipment.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/equipment.html'));
});

app.get('/harvest.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/harvest.html'));
});

app.get('/settings.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/settings.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/login.html'));
});

app.get('/register.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/register.html'));
});

// ===== Static File Middleware (AFTER ROUTES) =====
app.use(express.static(path.join(__dirname, '../html')));
app.use('/js', express.static(path.join(__dirname, '../js')));

// ===== 404 Handler =====
app.use((req, res) => {
    res.status(404).json({ error: 'Page not found' });
});

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(`✓ Verdant Frontend Server running on http://localhost:${PORT}`);
    console.log(`✓ Access the app at:`);
    console.log(`  - Dashboard: http://localhost:${PORT}`);
    console.log(`  - Inventory: http://localhost:${PORT}/inventory.html`);
    console.log(`  - Fields: http://localhost:${PORT}/fields.html`);
    console.log(`  - Equipment: http://localhost:${PORT}/equipment.html`);
    console.log(`  - Harvest: http://localhost:${PORT}/harvest.html`);
    console.log(`  - Settings: http://localhost:${PORT}/settings.html`);
    console.log(`  - Login: http://localhost:${PORT}/login.html`);
    console.log(`  - Register: http://localhost:${PORT}/register.html`);
    console.log(`\n✓ Backend API available at http://localhost:5000/api`);
});

process.on('SIGINT', () => {
    console.log('\nShutting down frontend server...');
    process.exit(0);
});
