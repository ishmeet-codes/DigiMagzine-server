const express = require('express');
const app = express();
const port = 3000;
const bodyParser = require("body-parser");
const cors = require('cors');
const path = require('path');
const fs = require('fs');

app.use(bodyParser.json());
app.use(cors());

// ----------------------
// Route: Get specific page
// ----------------------
app.get('/pages/:magazine/:pageNumber', (req, res) => {
    const { magazine, pageNumber } = req.params;
    const imagePath = path.join(__dirname, 'magazines', magazine, pageNumber);

    fs.access(imagePath, fs.constants.F_OK, (err) => {
        if (err) {
            return res.status(404).json({
                status: 404,
                message: "Image Not Found!"
            });
        }
        res.sendFile(imagePath);
    });
});

// ----------------------
// Route: List all magazines
// ----------------------
app.get('/magazines', (req, res) => {
    const magazinesDir = path.join(__dirname, 'magazines');

    fs.readdir(magazinesDir, { withFileTypes: true }, (err, files) => {
        if (err) {
            return res.status(500).json({
                status: 500,
                message: "Error reading magazines directory"
            });
        }

        const magazines = files
            .filter(dirent => dirent.isDirectory())
            .map(dirent => dirent.name);

        res.json({ magazines });
    });
});

// ----------------------
// Route: List all pages in a magazine
// ----------------------
app.get('/magazines/:magazine', (req, res) => {
    const { magazine } = req.params;
    const magazinePath = path.join(__dirname, 'magazines', magazine);

    fs.readdir(magazinePath, (err, files) => {
        if (err) {
            return res.status(404).json({
                status: 404,
                message: "Magazine not found"
            });
        }

        // Filter only image/pdf files
        let pages = files.filter(file =>
            /\.(jpg|jpeg|png|gif|webp|pdf)$/i.test(file)
        );

        // Natural sort: 1.png, 2.png, 10.png (not 1, 10, 2)
        pages.sort((a, b) => {
            const numA = parseInt(a.match(/\d+/));
            const numB = parseInt(b.match(/\d+/));
            if (!isNaN(numA) && !isNaN(numB)) {
                return numA - numB;
            }
            return a.localeCompare(b);
        });

        res.json({ magazine, pages });
    });
});

// ----------------------
// Start Server
// ----------------------
app.listen(port, () => {
    console.log(`App listening on http://localhost:${port}`);
});
