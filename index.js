
const express = require("express");
const axios = require("axios");

const app = express();

const PORT = 3089;
const BASE_URL = "http://189.72.178.30:3088";

// 3 Days Cache
const CACHE_DURATION =600;

const cache = new Map();

// ======================================
// CACHE HELPER
// ======================================

async function getCachedResponse(cacheKey, apiUrl, params) {
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log("CACHE HIT:", cacheKey);
        return cached.data;
    }

    console.log("CACHE MISS:", cacheKey);

    const response = await axios.get(apiUrl, {
        params,
        timeout: 30000
    });

    // Store response.data exactly as received
    cache.set(cacheKey, {
        timestamp: Date.now(),
        data: response.data
    });

    return response.data;
}


app.get("/sportapi/match-list", async (req, res) => {
    try {
        const { sportsid,key } = req.query;
        if (!key || key !== "sjkloiuytgv6789fdghyj") {
            return res.status(403).json({ success: false, message: "Forbidden: Invalid API Key" });
        }

        const cacheKey = `matchList_${sportsid}`;

        const data = await getCachedResponse(
            cacheKey,
            `${BASE_URL}/sportapi/match-list`,
            { sportsid }
        );

        res.json(data);

    } catch (error) {
        console.error("Match List Error:", error.message);

        res.status(error.response?.status || 500).json(
            error.response?.data || {
                success: false,
                message: "API request failed"
            }
        );
    }
});
// ======================================
// PRIVATE DATA API
// ======================================

app.get("/sportapi/privateData", async (req, res) => {
    try {
        const { marketId, gmid, sportsid ,key} = req.query;
        if (!key || key !== "sjkloiuytgv6789fdghyj") {
            return res.status(403).json({ success: false, message: "Forbidden: Invalid API Key" });
        }

        const cacheKey = `privateData_${marketId}_${gmid}_${sportsid}`;

        const data = await getCachedResponse(
            cacheKey,
            `${BASE_URL}/sportapi/privateData`,
            { marketId, gmid, sportsid }
        );

        res.json(data);

    } catch (error) {
        console.error("PrivateData Error:", error.message);

        res.status(error.response?.status || 500).json(
            error.response?.data || {
                success: false,
                message: "API request failed"
            }
        );
    }
});

// ======================================
// SPORTS RESULT API
// ======================================

app.get("/sportapi/sportsResult", async (req, res) => {
    try {
        const { sportsid, gmid, key } = req.query;
            if (!key || key !== "sjkloiuytgv6789fdghyj") {
            return res.status(403).json({ success: false, message: "Forbidden: Invalid API Key" });
        }

        const cacheKey = `sportsResult_${sportsid}_${gmid}`;

        const data = await getCachedResponse(
            cacheKey,
            `${BASE_URL}/sportapi/sportsResult`,
            { sportsid, gmid }
        );

        res.json(data);

    } catch (error) {
        console.error("SportsResult Error:", error.message);

        res.status(error.response?.status || 500).json(
            error.response?.data || {
                success: false,
                message: "API request failed"
            }
        );
    }
});

// ======================================
// HEALTH CHECK
// ======================================

app.get("/", (req, res) => {
    res.send("Sports API Proxy Running");
});

// ======================================
// SERVER
// ======================================

app.listen(PORT, () => {
    console.log(`Sports Proxy Running on Port ${PORT}`);
});
