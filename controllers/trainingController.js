const db = require('../config/db');

// Get training data for a specific business
exports.getTrainingDataByBusiness = async (req, res) => {
    const { business_id } = req.params;
    try {
        const [rows] = await db.execute('SELECT * FROM training_data WHERE business_id = ?', [business_id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Add training data
exports.createTrainingData = async (req, res) => {
    const { business_id, question, answer } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO training_data (business_id, question, answer) VALUES (?, ?, ?)',
            [business_id, question, answer]
        );
        res.status(201).json({ id: result.insertId, business_id, question, answer });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Update training data
exports.updateTrainingData = async (req, res) => {
    const { id } = req.params;
    const { question, answer } = req.body;
    try {
        await db.execute('UPDATE training_data SET question=?, answer=? WHERE id=?', [question, answer, id]);
        res.json({ message: 'Training data updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Delete training data
exports.deleteTrainingData = async (req, res) => {
    const { id } = req.params;
    try {
        await db.execute('DELETE FROM training_data WHERE id = ?', [id]);
        res.json({ message: 'Training data deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
