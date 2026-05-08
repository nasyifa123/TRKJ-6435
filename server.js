const express = require('express');
const app = express();
app.use(express.json());

// --- DATABASE SIMULASI ---
const tenants = [
    { id: 't-001', name: 'Klinik Sehat', apiKey: 'key-klinik-123' },
    { id: 't-002', name: 'Toko Sepatu Langkah', apiKey: 'key-sepatu-456' }
];

const chatbotConfigs = [
    { 
        id: 1, 
        tenant_id: 't-001', 
        systemPrompt: 'Anda adalah asisten medis. Jawab dengan empati dan formal.' 
    },
    { 
        id: 2, 
        tenant_id: 't-002', 
        systemPrompt: 'Anda adalah admin toko sepatu. Jawab dengan santai dan gaul.' 
    }
];

// --- MIDDLEWARE IDENTIFIKASI TENANT ---
const tenantMiddleware = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
        return res.status(401).json({ error: 'API Key tidak ditemukan.' });
    }

    const currentTenant = tenants.find(t => t.apiKey === apiKey);

    if (!currentTenant) {
        return res.status(403).json({ error: 'API Key tidak valid.' });
    }

    req.tenant = currentTenant;
    next();
};

app.use(tenantMiddleware);

// --- ENDPOINT UNTUK MENGAMBIL DATA ---
app.get('/api/chatbot/config', (req, res) => {
    const activeTenantId = req.tenant.id;
    const config = chatbotConfigs.find(c => c.tenant_id === activeTenantId);

    if (!config) {
        return res.status(404).json({ error: 'Konfigurasi tidak ditemukan.' });
    }

    res.json({
        message: `Berhasil mengambil konfigurasi untuk ${req.tenant.name}`,
        systemPrompt: config.systemPrompt
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server Multi-Tenant berjalan di http://localhost:${PORT}`);
});