const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const multer = require('multer');
const fs = require('fs');
const { connect, getPool } = require('./database');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));
app.use(session({
    secret: 'fcj-security-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Configure multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedExts = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.zip', '.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowedExts.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    }
});

// Health check
app.get('/api/health', (req, res) => {
    const pool = getPool();
    res.json({ status: 'ok', database: pool ? 'connected' : 'disconnected' });
});

// Register user
app.post('/api/register', async (req, res) => {
    try {
        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const { fullname, email, password, company, interest } = req.body;
        const conn = await pool.getConnection();
        
        const [existingUser] = await conn.query('SELECT * FROM Users WHERE email = ?', [email]);
        
        if (existingUser.length > 0) {
            conn.release();
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        await conn.query(
            'INSERT INTO Users (fullname, email, password, company, interest) VALUES (?, ?, ?, ?, ?)',
            [fullname, email, password, company, interest]
        );
        conn.release();

        res.json({ success: true, message: 'User registered successfully' });
    } catch (err) {
        console.error('Registration error:', err.message);
        res.status(500).json({ success: false, message: 'Registration failed' });
    }
});

// Login user
app.post('/api/login', async (req, res) => {
    try {
        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const { email, password } = req.body;
        const conn = await pool.getConnection();
        
        const [result] = await conn.query(
            'SELECT id, fullname, email, isAdmin FROM Users WHERE email = ? AND password = ?',
            [email, password]
        );
        conn.release();

        if (result.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const user = result[0];
        req.session.user = user;
        res.json({ success: true, user: user });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
});

// Get current user
app.get('/api/user', (req, res) => {
    if (req.session.user) {
        res.json({ success: true, user: req.session.user });
    } else {
        res.json({ success: false, user: null });
    }
});

// Get mentors
app.get('/api/mentors', async (req, res) => {
    try {
        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        const [result] = await conn.query('SELECT id, fullname, title, company, email, expertise FROM Mentors ORDER BY createdAt DESC');
        conn.release();
        
        res.json({ success: true, mentors: result });
    } catch (err) {
        console.error('Get mentors error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to get mentors' });
    }
});

// Get all users
app.get('/api/users', async (req, res) => {
    try {
        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const isAdmin = req.query.isAdmin;
        const conn = await pool.getConnection();
        
        let query = 'SELECT id, fullname, email, company, interest, registeredAt FROM Users';
        if (isAdmin === '1') {
            query += ' WHERE isAdmin = 1';
        }
        query += ' ORDER BY registeredAt DESC';
        
        const [result] = await conn.query(query);
        conn.release();
        
        res.json({ success: true, users: result });
    } catch (err) {
        console.error('Get users error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to get users' });
    }
});

// Delete user
app.delete('/api/users/:id', async (req, res) => {
    try {
        if (!req.session.user || !req.session.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        await conn.query('DELETE FROM Users WHERE id = ?', [req.params.id]);
        conn.release();
        
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (err) {
        console.error('Delete user error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to delete user' });
    }
});

// Submit content
app.post('/api/submit', upload.fields([{ name: 'document', maxCount: 1 }, { name: 'image', maxCount: 1 }]), async (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ success: false, message: 'Not logged in' });
        }

        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const { category, title, content, link } = req.body;
        const documentPath = req.files?.document ? req.files.document[0].filename : null;
        const imagePath = req.files?.image ? req.files.image[0].filename : null;
        
        const conn = await pool.getConnection();
        await conn.query(
            'INSERT INTO Submissions (userId, category, title, content, link, documentPath, imagePath) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.session.user.id, category, title, content, link, documentPath, imagePath]
        );
        conn.release();

        res.json({ success: true, message: 'Content submitted successfully' });
    } catch (err) {
        console.error('Submit error:', err.message);
        res.status(500).json({ success: false, message: 'Submission failed' });
    }
});

// Get user submissions
app.get('/api/user-submissions', async (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ success: false, message: 'Not logged in' });
        }

        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        const [result] = await conn.query(
            'SELECT id, category, title, content, link, documentPath, imagePath, status, submittedAt FROM Submissions WHERE userId = ? ORDER BY submittedAt DESC',
            [req.session.user.id]
        );
        conn.release();
        
        res.json({ success: true, submissions: result });
    } catch (err) {
        console.error('Get user submissions error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to get submissions' });
    }
});

// Get submissions (admin)
app.get('/api/submissions', async (req, res) => {
    try {
        if (!req.session.user || !req.session.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        const [result] = await conn.query(`
            SELECT s.id, s.userId, s.category, s.title, s.content, s.link, s.documentPath, s.imagePath, s.status, s.submittedAt, u.fullname, u.email
            FROM Submissions s
            JOIN Users u ON s.userId = u.id
            ORDER BY s.submittedAt DESC
        `);
        conn.release();
        
        res.json({ success: true, submissions: result });
    } catch (err) {
        console.error('Get submissions error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to get submissions' });
    }
});

// Approve submission
app.post('/api/submissions/:id/approve', async (req, res) => {
    try {
        if (!req.session.user || !req.session.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        await conn.query(
            "UPDATE Submissions SET status = 'approved', approvedAt = NOW() WHERE id = ?",
            [req.params.id]
        );
        conn.release();
        
        res.json({ success: true, message: 'Submission approved' });
    } catch (err) {
        console.error('Approve error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to approve' });
    }
});

// Reject submission
app.post('/api/submissions/:id/reject', async (req, res) => {
    try {
        if (!req.session.user || !req.session.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        await conn.query(
            "UPDATE Submissions SET status = 'rejected' WHERE id = ?",
            [req.params.id]
        );
        conn.release();
        
        res.json({ success: true, message: 'Submission rejected' });
    } catch (err) {
        console.error('Reject error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to reject' });
    }
});

// Delete submission
app.delete('/api/submissions/:id', async (req, res) => {
    try {
        if (!req.session.user || !req.session.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        await conn.query('DELETE FROM Submissions WHERE id = ?', [req.params.id]);
        conn.release();
        
        res.json({ success: true, message: 'Submission deleted successfully' });
    } catch (err) {
        console.error('Delete submission error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to delete submission' });
    }
});

// Get approved submissions
app.get('/api/approved-submissions/:category', async (req, res) => {
    try {
        const pool = getPool();
        if (!pool) {
            return res.status(500).json({ success: false, message: 'Database not connected' });
        }

        const conn = await pool.getConnection();
        const [result] = await conn.query(
            "SELECT id, title, content, link, documentPath, imagePath, submittedAt FROM Submissions WHERE category = ? AND status = 'approved' ORDER BY submittedAt DESC",
            [req.params.category]
        );
        conn.release();
        
        res.json({ success: true, submissions: result });
    } catch (err) {
        console.error('Get approved submissions error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to get submissions' });
    }
});

// Download file
app.get('/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    const filepath = path.join(uploadsDir, filename);
    
    if (fs.existsSync(filepath)) {
        res.download(filepath);
    } else {
        res.status(404).json({ success: false, message: 'File not found' });
    }
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Start server
const PORT = 3000;
connect().then(() => {
    app.listen(PORT, () => {
        console.log(`\n✓ Server running on http://localhost:${PORT}`);
    });
});
