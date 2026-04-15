'use strict';

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;

const PUBLIC_DIR = path.join(__dirname, '../public');
const VIEWS_DIR  = path.join(__dirname, '../views');

const dbPathCandidate = path.join(__dirname, '../data/sensor_data.db');
const DB_PATH = fs.existsSync(dbPathCandidate) 
    ? dbPathCandidate 
    : path.join(__dirname, '../../data/sensor_data.db');

let db;
try {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    console.log(`[System] Connected to DB: ${DB_PATH}`);
} catch (err) {
    console.error('[Error] DB Connection failed', err);
    process.exit(1);
}

// ==================================================================

app.set('views', VIEWS_DIR);
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout'); 

app.use(express.static(PUBLIC_DIR));
app.use(express.json());

app.use((req, res, next) => {
    res.locals.hideBlocks = false;
    res.locals.hideDates = false;
    res.locals.hideInterval = false;
    res.locals.hideParams = false;
    next();
});
// ==================================================================

app.get('/', (req, res) => res.redirect('/monitor'));

app.get('/monitor', (req, res) => {
    res.render('monitor', { 
        title: 'Монитор',
        // hideParams: true, 
        // hideBlocks: true,
        // hideDates: true 
    });
});

app.get('/graphs', (req, res) => {
    res.render('graphs', { title: 'Графики' });
});

app.get('/bd', (req, res) => {
    res.render('bd', { title: 'База данных', headerType: 'simple' });
});

// ==================================================================

app.get('/api/latest', (req, res) => {
    try {
        const row = db.prepare('SELECT * FROM measurements ORDER BY ts_iso DESC LIMIT 1').get();
        res.json(row || {});
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/monitor-history', (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT * FROM measurements 
            ORDER BY ts_iso DESC 
            LIMIT 15
        `).all();
        
        res.json(rows.reverse());
    } catch (e) {
        console.error("ОШИБКА БАЗЫ ДАННЫХ:", e.message);
        res.status(500).json({ error: "Ошибка БД", details: e.message });
    }
});

app.get('/api/recent', (req, res) => {
    try {
        const limit = req.query.limit ? Number(req.query.limit) : 1000;
        const rows = db.prepare(`
            SELECT * FROM measurements 
            ORDER BY ts_iso DESC 
            LIMIT ?
        `).all(limit);
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ==================================================================

app.listen(PORT, () => {
    console.log(`Server is running`);
});