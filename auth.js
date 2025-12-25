// User authentication using SQL Server backend
class UserDatabase {
    constructor() {
        this.apiUrl = 'http://localhost:3000/api';
    }

    async saveUser(userData) {
        try {
            const response = await fetch(`${this.apiUrl}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();
            return result;
        } catch (err) {
            console.error('Registration error:', err);
            return { success: false, message: 'Registration failed' };
        }
    }

    async authenticateUser(email, password) {
        try {
            const response = await fetch(`${this.apiUrl}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('currentUser', JSON.stringify(result.user));
            }
            
            return result;
        } catch (err) {
            console.error('Login error:', err);
            return { success: false, message: 'Login failed' };
        }
    }

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser'));
    }

    logout() {
        localStorage.removeItem('currentUser');
    }

    isLoggedIn() {
        return localStorage.getItem('currentUser') !== null;
    }
}

const userDB = new UserDatabase();
