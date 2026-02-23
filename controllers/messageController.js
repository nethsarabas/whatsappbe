const db = require('../config/db');

// Get chat history for a business and user
exports.getMessageHistory = async (req, res) => {
    const { business_id } = req.params;
    try {
        const [rows] = await db.execute(
            'SELECT * FROM messages WHERE business_id = ? ORDER BY timestamp DESC',
            [business_id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Get all recent messages across all businesses (for admin dashboard)
exports.getAllMessages = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT m.*, b.name as business_name 
            FROM messages m 
            JOIN businesses b ON m.business_id = b.id 
            ORDER BY m.timestamp DESC 
            LIMIT 100
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
