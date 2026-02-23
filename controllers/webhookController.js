const db = require('../config/db');
const aiService = require('../services/aiService');
const whatsappService = require('../services/whatsappService');
const fs = require('fs');
const path = require('path');

// Verify webhook (for Meta setup)
exports.verifyWebhook = (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
        if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
            console.log('WEBHOOK_VERIFIED');
            res.status(200).send(challenge);
        } else {
            res.sendStatus(403);
        }
    }
};

// Handle incoming messages
exports.handleWebhook = async (req, res) => {
    const body = req.body;

    // Debug: Log incoming webhook request
    console.log('--- Incoming Webhook ---');
    console.log(JSON.stringify(body, null, 2));

    // Also log to a file for persistence during testing
    try {
        fs.appendFileSync(path.join(__dirname, '../../webhook_debug.log'), `[${new Date().toISOString()}] ${JSON.stringify(body)}\n`);
    } catch (e) { }

    if (body.object === 'whatsapp_business_account') {
        try {
            const entry = body.entry[0];
            const changes = entry.changes[0];
            const value = changes.value;
            const messageObj = value.messages ? value.messages[0] : null;

            if (messageObj && messageObj.type === 'text') {
                const from = messageObj.from; // User number
                const messageText = messageObj.text.body;
                const businessNumber = value.metadata.display_phone_number;

                // Step 1: Identify business using WhatsApp number (Flexible matching for + prefix)
                const normalizedBizNumber = businessNumber.replace(/\D/g, ''); // Extract only digits
                const [bizRows] = await db.execute(
                    "SELECT * FROM businesses WHERE REPLACE(REPLACE(whatsapp_number, '+', ''), ' ', '') = ?",
                    [normalizedBizNumber]
                );

                if (bizRows.length === 0) {
                    console.log(`Business not found for normalized number: ${normalizedBizNumber}`);
                    return res.sendStatus(200);
                }

                const business = bizRows[0];

                // Step 2: Check if bot status is ACTIVE
                if (business.status !== 'ACTIVE') {
                    console.log(`Bot for ${business.name} is on HOLD.`);
                    return res.sendStatus(200);
                }

                // Log incoming message
                await db.execute(
                    'INSERT INTO messages (business_id, user_number, message, role) VALUES (?, ?, ?, ?)',
                    [business.id, from, messageText, 'user']
                );

                // Step 3: Match with training data
                const [tdRows] = await db.execute('SELECT * FROM training_data WHERE business_id = ?', [business.id]);
                let reply = null;

                // Simple keyword matching (can be improved)
                for (const row of tdRows) {
                    if (messageText.toLowerCase().includes(row.question.toLowerCase())) {
                        reply = row.answer;
                        break;
                    }
                }

                // Step 4: If no match -> send to OpenAI API
                if (!reply) {
                    reply = await aiService.getAIResponse(messageText, business);
                }

                // Step 5: Send reply back via WhatsApp
                if (business.meta_api_token === 'root' || business.meta_phone_id === 'admin') {
                    console.error('ERROR: Placeholder Meta credentials found. Please update them in the dashboard.');
                    return res.sendStatus(200);
                }

                await whatsappService.sendMessage(business, from, reply);

                // Log outgoing message
                await db.execute(
                    'INSERT INTO messages (business_id, user_number, message, role) VALUES (?, ?, ?, ?)',
                    [business.id, from, reply, 'bot']
                );
            }

            res.sendStatus(200);
        } catch (error) {
            console.error('Webhook processing error:', error);
            res.sendStatus(500);
        }
    } else {
        res.sendStatus(404);
    }
};
