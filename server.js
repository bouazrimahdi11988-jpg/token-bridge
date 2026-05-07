const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ── مفتاح الحماية ─────────────────────────────────────────
const SECRET_KEY = process.env.SECRET_KEY || "غيّر-هذا-المفتاح";

function checkSecret(req, res, next) {
    if (req.headers['x-secret'] !== SECRET_KEY) {
        return res.status(401).json({ ok: false, error: "غير مصرح" });
    }
    next();
}

// ── مخزن الغرف والتوكنات ──────────────────────────────────
let storage = {};

// 1. استقبال وتخزين التوكنات (Collector)
app.post('/api/public/hcap/push', checkSecret, (req, res) => {
    const { room, token } = req.body;
    if (!storage[room]) storage[room] = [];

    storage[room].push({
        token: token,
        timestamp: Date.now()
    });

    console.log(`[+] توكن جديد في [${room}]. المجموع الحالي: ${storage[room].length}`);
    res.json({ ok: true });
});

// 2. سحب أقدم توكن صالح (Injector)
app.post('/api/public/hcap/pop', checkSecret, (req, res) => {
    const { room } = req.body;
    const EXPIRE_TIME = 110 * 1000;

    if (!storage[room] || storage[room].length === 0) {
        return res.json({ ok: false, error: "المخزن فارغ" });
    }

    const now = Date.now();
    while (storage[room].length > 0 && (now - storage[room][0].timestamp) > EXPIRE_TIME) {
        storage[room].shift();
        console.log(`[!] حذف توكن منتهي الصلاحية`);
    }

    if (storage[room].length > 0) {
        const validToken = storage[room].shift();
        console.log(`[-] تم استعمال توكن من [${room}]. المتبقي: ${storage[room].length}`);
        res.json({ ok: true, token: validToken.token, timestamp: validToken.timestamp });
    } else {
        res.json({ ok: false, error: "كل التوكنات انتهت صلاحيتها" });
    }
});

// 3. مراقبة التوكنات (محمي بالمفتاح)
app.get('/status', checkSecret, (req, res) => {
    const report = {};
    for (let room in storage) {
        report[room] = {
            count: storage[room].length,
            tokens: storage[room].map(t => ({
                age: Math.floor((Date.now() - t.timestamp) / 1000) + "s"
            }))
        };
    }
    res.json(report);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`
    🚀 السيرفر يعمل على المنفذ ${PORT}
    🔑 المفتاح السري: ${SECRET_KEY}
    `);
});
