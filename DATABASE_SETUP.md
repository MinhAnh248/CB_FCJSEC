# SQL Server Database Setup Guide

## Prerequisites
- Microsoft SQL Server installed
- SQL Server Management Studio (SSMS)
- Node.js installed

## Setup Steps

### 1. Create Database in SQL Server
Open SQL Server Management Studio and run:

```sql
CREATE DATABASE FCJ_Security;
GO

USE FCJ_Security;
GO

USE FCJ_Security;
GO
```

### 2. Configure Server Connection
Edit `server.js` and update the SQL Server configuration:

```javascript
const config = {
    server: 'YOUR_SERVER_NAME',
    authentication: {
        type: 'default',
        options: {
            userName: 'sa',
            password: 'YOUR_PASSWORD'
        }
    },
    options: {
        database: 'FCJ_Security',
        trustServerCertificate: true
    }
};
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Server
```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Register User
- **POST** `/api/register`
- Body: `{ fullname, email, password, company, interest }`

### Login User
- **POST** `/api/login`
- Body: `{ email, password }`

## Notes
- Passwords are stored as plain text (use bcrypt for production)
- Update SQL Server credentials in server.js
- Ensure SQL Server is running before starting the Node.js server
