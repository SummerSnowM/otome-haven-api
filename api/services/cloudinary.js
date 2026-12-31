const axios = require("axios");
const express = require("express");
const multer = require("multer");
const { randomUUID } = require("crypto");
const upload = multer();

const cloudinaryAPIKey = process.env.VITE_CLOUDINARY_API_KEY;
const cloudinaryAPISecret = process.env.VITE_CLOUDINARY_API_SECRET;
const cloudinaryCloudName = process.env.VITE_CLOUDINARY_CLOUD_NAME;
const cloudinaryPreset = process.env.VITE_CLOUDINARY_PRESET;
const cloudinaryUrl = `https://${cloudinaryAPIKey}:${cloudinaryAPISecret}@api.cloudinary.com/v1_1/${cloudinaryCloudName}`;

module.exports = () => {
    const router = express.Router();

    // Fetch Cgs from Cloudinary Folders
    router.get("/:gameId/:charId", async (req, res) => {
        const {gameId, charId} = req.params;
        if (gameId == null || charId == null) {
            console.error("Cloudinary Fetch Failed: Empty Game Id or Character Id");
            res.status(400).json({ message: "Cloudinary Fetch Failed: " + error.message });
        }

        try {
            const data = {
                params: {"asset_folder": `${gameId}/${charId}`},
                auth: {username: cloudinaryAPIKey, password: cloudinaryAPISecret},
            };
            const response = await axios.get(`${cloudinaryUrl}/resources/by_asset_folder`, data);
            res.status(200).json({ data: response.data.resources.map((r) => ({
                public_id: r.public_id,
                url: r.secure_url,
            })) });
        } catch(error) {
            console.log("Body:", error.response?.data);
            res.status(500).json({ message: "Cloudinary Fetch Failed: " + error.message });
        } 
    });

    //Upload images to specific destination folder
    router.post("/:gameId/:charId", upload.single("file"), async (req, res) => {
        const file = req.file;
        const {gameId, charId} = req.params;
        if (!file) {
            console.error("Cloudinary upload failed: no file provided!");
            return res.status(400).json({ message: "No file provided" });        }
        try {
            const formData = new FormData();
            formData.append("file", new Blob([file.buffer], { type: file.mimetype }), file.originalname);
            formData.append('upload_preset', cloudinaryPreset);
            formData.append('asset_folder', `/${gameId}/${charId}`);
            formData.append('public_id', randomUUID());
            formData.append('timestamp', Date.now());
            formData.append('api_key', cloudinaryAPIKey);

            const response = await axios.post(`${cloudinaryUrl}/upload`, formData)
            res.status(200).json({ url: response.data.secure_url });
        } catch (error) {
            console.error("Cloudinary upload failed:" + error.message);
            console.log("Body:", error.response?.data);
            res.status(500).json({ message: "Cloudinary Upload Failed: " + error.message });
        } 
    });

    // Delete Specific Images From Destination Folder
    router.delete(`/:publicId`, async (req, res) => {
        const {publicId} = req.params;
        try {
            const response = await axios.delete(`${cloudinaryUrl}/resources/image/upload`, {
                params: {public_ids: [publicId], invalidate: true},
                auth: {
                    username: cloudinaryAPIKey,
                    password: cloudinaryAPISecret,
                }
            })
            res.status(200).json({ data: response.data.deleted });
        } catch(error) {
            console.error(error.message);
            console.log("Body:", error.response?.data);
            res.status(500).json({ message: "Cloudinary Fetch Failed: " + error.message });
        }
    })

    return router;
}