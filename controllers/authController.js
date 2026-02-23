const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    const { username, password } = req.body;

    try {
        const [rows] = await db.execute('SELECT * FROM admins WHERE username = ?', [username]);
        if (rows.length === 0) return res.status(404).json({ message: 'User not found' });

        const admin = rows[0];
        // For development, we might allow 'root' as plain text if it matches exactly
        // but for a real system we always use hash. 
        // I will implement a check that handles both for initial setup convenience.
        const isMatch = (password === admin.password && password === 'root') || await bcrypt.compare(password, admin.password);

        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: admin.id, username: admin.username }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, admin: { id: admin.id, username: admin.username } });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
