
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const client = await pool.connect();

    try {
        const passwordHash = await bcrypt.hash(password, 10);

        await client.query('BEGIN');

        // 1. Create user
        const userResult = await client.query(
            `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
            [name.trim(), email.trim().toLowerCase(), passwordHash]
        );
        const user = userResult.rows[0];

        // 2. Create bank account with ₹1000 starter balance
        const accountNumber = `SB${String(user.id).padStart(6, '0')}`;
        const accountResult = await client.query(
            `INSERT INTO accounts (user_id, account_number, balance)
       VALUES ($1, $2, $3)
       RETURNING id, account_number, balance`,
            [user.id, accountNumber, 1000.0]
        );
        const account = accountResult.rows[0];

        // 3. Log starter deposit in transactions ledger
        await client.query(
            `INSERT INTO transactions (from_account_id, to_account_id, amount, type, description)
       VALUES ($1, $2, $3, 'deposit', 'Welcome demo bonus')`,
            [null, account.id, 1000.0]
        );

        await client.query('COMMIT');

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({ token, user, account });
    } catch (error) {
        await client.query('ROLLBACK');

        if (error.code === '23505') {
            return res.status(409).json({ error: 'Email already registered' });
        }

        console.error('Signup error:', error.message);
        res.status(500).json({ error: 'Server error during signup' });
    } finally {
        client.release();
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        const userResult = await pool.query(
            'SELECT id, name, email, password_hash FROM users WHERE email = $1',
            [email.trim().toLowerCase()]
        );
        const user = userResult.rows[0];

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const accountResult = await pool.query(
            'SELECT id, account_number, balance FROM accounts WHERE user_id = $1',
            [user.id]
        );

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
            account: accountResult.rows[0],
        });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ error: 'Server error during login' });
    }
});

module.exports = router;
