# 🚀 Token Bridge Server

سيرفر وسيط بين الإضافتين لنقل التوكنات عبر الإنترنت.

---

## ▶️ الرفع على Railway (مجاني)

1. **ارفع هذا الفولدر على GitHub** (مستودع جديد)

2. **اذهب إلى [railway.app](https://railway.app)**
   - سجّل دخول بـ GitHub
   - اضغط **New Project** → **Deploy from GitHub**
   - اختر المستودع

3. **أضف المتغير السري:**
   - في لوحة Railway → **Variables**
   - أضف: `SECRET_KEY` = `اكتب-مفتاحك-هنا`

4. **انسخ الرابط العام** من قسم **Settings → Domains**
   ```
   https://token-bridge-xxx.up.railway.app
   ```

---

## 🔌 الإضافة الأولى (Collector) — دفع التوكن

```javascript
fetch("https://token-bridge-xxx.up.railway.app/api/public/hcap/push", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "x-secret": "مفتاحك-هنا"
    },
    body: JSON.stringify({
        room: "room1",
        token: TOKEN_المولد
    })
});
```

---

## 🔌 الإضافة الثانية (Injector) — سحب التوكن

```javascript
const res = await fetch("https://token-bridge-xxx.up.railway.app/api/public/hcap/pop", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "x-secret": "مفتاحك-هنا"
    },
    body: JSON.stringify({ room: "room1" })
});

const data = await res.json();
if (data.ok) {
    injectToken(data.token); // دالتك الموجودة
}
```

---

## 📋 manifest.json — للإضافتين

```json
"host_permissions": [
  "https://token-bridge-xxx.up.railway.app/*"
]
```

---

## 👁️ مراقبة التوكنات

```
GET https://token-bridge-xxx.up.railway.app/status
Header: x-secret: مفتاحك-هنا
```
