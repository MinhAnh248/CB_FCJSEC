const mysql = require('mysql2/promise');

const config = {
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '',
    supportBigNumbers: true,
    bigNumberStrings: true
};

const dbConfig = {
    ...config,
    database: 'tadaship_fcjsec'
};

let pool;

async function connect() {
    try {
        // Kết nối tới database tadaship_fcjsec
        pool = mysql.createPool(dbConfig);
        const conn = await pool.getConnection();
        await conn.release();
        console.log('✓ Connected to MariaDB (tadaship_fcjsec)');
        await createTables();
    } catch (err) {
        console.error('✗ Database connection error:', err.message);
        console.log('\nPlease check:');
        console.log('1. MariaDB is running');
        console.log('2. Database "tadaship_fcjsec" exists');
        console.log('3. Username and password are correct');
    }
}

async function createTables() {
    try {
        const conn = await pool.getConnection();
        
        await conn.query(`
            CREATE TABLE IF NOT EXISTS Users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                fullname VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                company VARCHAR(255),
                interest VARCHAR(255),
                isAdmin TINYINT DEFAULT 0,
                registeredAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✓ Users table ready');

        await conn.query(`
            CREATE TABLE IF NOT EXISTS Submissions (
                id INT PRIMARY KEY AUTO_INCREMENT,
                userId INT NOT NULL,
                category VARCHAR(50) NOT NULL,
                title VARCHAR(255) NOT NULL,
                content LONGTEXT NOT NULL,
                link VARCHAR(500),
                documentPath VARCHAR(500),
                imagePath VARCHAR(500),
                status VARCHAR(20) DEFAULT 'pending',
                submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                approvedAt DATETIME,
                FOREIGN KEY (userId) REFERENCES Users(id)
            )
        `);
        console.log('✓ Submissions table ready');

        await conn.query(`
            CREATE TABLE IF NOT EXISTS Mentors (
                id INT PRIMARY KEY AUTO_INCREMENT,
                fullname VARCHAR(255) NOT NULL,
                title VARCHAR(255) NOT NULL,
                company VARCHAR(255),
                email VARCHAR(255),
                expertise LONGTEXT,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✓ Mentors table ready');
        
        await insertDefaultMentors(conn);
        conn.release();
    } catch (err) {
        console.error('✗ Error creating tables:', err.message);
    }
}

async function insertDefaultMentors(conn) {
    try {
        const [rows] = await conn.query('SELECT COUNT(*) as count FROM Mentors');
        if (rows[0].count === 0) {
            await conn.query(
                'INSERT INTO Mentors (fullname, title, company, email, expertise) VALUES (?, ?, ?, ?, ?)',
                ['Taiki Dang', 'Solutions Architect - Cloud & Cyber Security Evangelist', 'Amazon Web Services (AWS)', 'taiki.dang@aws.com', 'AWS Cloud Solutions Architecture • Cloud Migration • Cloud Operations • Cybersecurity • Penetration Testing • DevSecOps • Program Management (PMP) • Technical Training & Mentorship']
            );
            console.log('✓ Default mentors inserted');
        }
    } catch (err) {
        console.error('Error inserting default mentors:', err.message);
    }
}

function getPool() {
    return pool;
}

module.exports = {
    connect,
    getPool
};
