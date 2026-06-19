const express = require("express");
const multer = require("multer");
const cors = require("cors");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.static("processed"));

// Storage
const storage = multer.diskStorage({
    destination: "./uploads",
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png"];
        if (allowed.includes(file.mimetype)) cb(null, true);
        else cb(new Error("Invalid file type"), false);
    }
});

// Upload + Preprocess API
app.post("/upload-process", upload.single("image"), async (req, res) => {
    try {
        const inputPath = req.file.path;
        const outputFile = "processed_" + Date.now() + ".png";
        const outputPath = path.join("processed", outputFile);

        // Ensure folder exists
        if (!fs.existsSync("processed")) {
            fs.mkdirSync("processed");
        }

        // PREPROCESSING PIPELINE
        await sharp(inputPath)
            .resize(256, 256)                // Resize
            .grayscale()                    // Noise reduction (simplified)
            .normalize()                    // Normalization
            .sharpen()                      // Enhancement
            .toFile(outputPath);

        res.json({
            message: "Image uploaded & processed successfully",
            processedImage: outputFile
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Error handling
app.use((err, req, res, next) => {
    res.status(400).json({ message: err.message });
});

app.listen(5000, () => {
    console.log("Server running at http://localhost:5000");
});