const db = require('../config/db');

// Get all businesses
exports.getAllBusinesses = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM businesses');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Add a new business
exports.createBusiness = async (req, res) => {
    const { name, description, phone_number, whatsapp_number, location, meta_api_token, meta_phone_id, meta_waba_id } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO businesses (name, description, phone_number, whatsapp_number, location, meta_api_token, meta_phone_id, meta_waba_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [name, description, phone_number, whatsapp_number, location, meta_api_token, meta_phone_id, meta_waba_id]
        );
        res.status(201).json({ id: result.insertId, name, whatsapp_number });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Update business
exports.updateBusiness = async (req, res) => {
    const { id } = req.params;
    const { name, description, phone_number, whatsapp_number, location, status, meta_api_token, meta_phone_id, meta_waba_id } = req.body;
    try {
        await db.execute(
            'UPDATE businesses SET name=?, description=?, phone_number=?, whatsapp_number=?, location=?, status=?, meta_api_token=?, meta_phone_id=?, meta_waba_id=? WHERE id=?',
            [name, description, phone_number, whatsapp_number, location, status, meta_api_token, meta_phone_id, meta_waba_id, id]
        );
        res.json({ message: 'Business updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Delete business
exports.deleteBusiness = async (req, res) => {
    const { id } = req.params;
    try {
        await db.execute('DELETE FROM businesses WHERE id = ?', [id]);
        res.json({ message: 'Business deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
