const db = require('./config/db');

async function check() {
    try {
        console.log('--- Businesses ---');
        const [businesses] = await db.execute('SELECT id, name, whatsapp_number, status FROM businesses');
        console.table(businesses);

        console.log('\n--- Recent Messages ---');
        const [messages] = await db.execute('SELECT * FROM messages ORDER BY timestamp DESC LIMIT 10');
        console.table(messages);

        process.exit(0);
    } catch (err) {
        console.error('Error checking DB:', err);
        process.exit(1);
    }
}

check();
