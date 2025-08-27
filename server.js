const express = require('express');
const multer = require('multer');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const path = require('path');

// Initialize app
const app = express();

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

const pws = "RamKrishna@1"
// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: pws, // Add your password
    database: 'portfolio',
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err);
        return;
    }
    console.log('Connected to MySQL database.');
});

// Multer setup for image uploads
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});
const upload = multer({ storage });

// Routes
app.get('/', (req, res) => {
    db.query('SELECT * FROM projects', (err, results) => {
        if (err) throw err;
        res.render('index', { projects: results });
    });
});

app.get('/admin', (req, res) => {
    db.query('SELECT * FROM projects', (err, results) => {
        if (err) throw err;
        res.render('admin', { projects: results });
    });
});

// Add project
app.get('/add', (req, res) => res.render('add'));
app.post('/add', upload.single('image'), (req, res) => {
    const { title, description } = req.body;
    const image = req.file.filename;

    const sql = 'INSERT INTO projects (title, description, image) VALUES (?, ?, ?)';
    db.query(sql, [title, description, image], (err) => {
        if (err) throw err;
        res.redirect('/admin');
    });
});

// Edit project
app.get('/edit/:id', (req, res) => {
    const sql = 'SELECT * FROM projects WHERE id = ?';
    db.query(sql, [req.params.id], (err, result) => {
        if (err) throw err;
        res.render('edit', { project: result[0] });
    });
});

app.post('/edit/:id', upload.single('image'), (req, res) => {
    const { title, description } = req.body;
    const image = req.file ? req.file.filename : req.body.oldImage;

    const sql = 'UPDATE projects SET title = ?, description = ?, image = ? WHERE id = ?';
    db.query(sql, [title, description, image, req.params.id], (err) => {
        if (err) throw err;
        res.redirect('/admin');
    });
});

// Delete project
app.post('/delete/:id', (req, res) => {
    const sql = 'DELETE FROM projects WHERE id = ?';
    db.query(sql, [req.params.id], (err) => {
        if (err) throw err;
        res.redirect('/admin');
    });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
