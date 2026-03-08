const express = require('express');
const multer = require('multer');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static('.'));  // Sert les fichiers HTML statiques

const upload = multer({ storage: multer.memoryStorage() });

// Route principale : scan d'image
app.post('/scan', upload.single('image'), async (req, res) => {
    try {
        if (!req.file && !req.body.url) {
            return res.status(400).json({ error: "Pas d'image ni d'URL reçue" });
        }

        let response;

        if (req.file) {
            // Upload fichier
            response = await axios.post(
                "https://api.trace.moe/search?anilistInfo",
                req.file.buffer,
                { headers: { "Content-Type": req.file.mimetype || "image/jpeg" } }
            );
        } else {
            // Recherche par URL
            response = await axios.get(
                `https://api.trace.moe/search?anilistInfo&url=${encodeURIComponent(req.body.url)}`
            );
        }

        const results = response.data.result;

        if (!results || results.length === 0) {
            return res.status(404).json({ message: "Aucun animé trouvé." });
        }

        // Retourner les 5 meilleurs résultats (même format qu'attendu par results.html)
        res.json({ result: results.slice(0, 5) });

    } catch (error) {
        console.error('Erreur /scan:', error.message);
        res.status(500).json({ error: "Erreur lors de l'analyse", detail: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Serveur AniFind lancé sur http://localhost:${PORT}`));
