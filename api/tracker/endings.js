const express = require("express");

module.exports = (pool) => {
    const router = express.Router();

    // Get best ending by character id
    router.get("/bestend/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT choices.id, choices.chapter, choices.description, endings.name FROM choices INNER JOIN routes ON choices.id = routes.choice_id INNER JOIN endings ON endings.id = routes.ending_id WHERE choices.character_id = $1 AND endings.name = $2 ORDER BY choices.chapter, choices.sequence",
                [id, "Best Ending"],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Best ending retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No endings found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get Bad Endings by Character Id
    router.get("/badend/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT choices.id, choices.chapter, choices.description, endings.name FROM choices INNER JOIN routes ON choices.id = routes.choice_id INNER JOIN endings ON endings.id = routes.ending_id WHERE choices.character_id = $1 AND endings.name = $2  ORDER BY choices.chapter, choices.sequence",
                [id, "Bad Ending"],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Bad ending retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No endings found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get best friends ending by character id
    router.get("/bffend/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT choices.id, choices.chapter, choices.description, endings.name FROM choices INNER JOIN routes ON choices.id = routes.choice_id INNER JOIN endings ON endings.id = routes.ending_id WHERE choices.character_id = $1 AND endings.name = $2  ORDER BY choices.chapter, choices.sequence",
                [id, "Best Friends Ending"],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Best friend ending retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No endings found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get normal ending by character id
    router.get("/normalend/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT choices.id, choices.chapter, choices.description, endings.name FROM choices INNER JOIN routes ON choices.id = routes.choice_id INNER JOIN endings ON endings.id = routes.ending_id WHERE choices.character_id = $1 AND endings.name = $2  ORDER BY choices.chapter, choices.sequence",
                [id, "Normal Ending"],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Normal ending retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No endings found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get game over ending by character id
    router.get("/gameoverend/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT choices.id, choices.chapter, choices.description, endings.name FROM choices INNER JOIN routes ON choices.id = routes.choice_id INNER JOIN endings ON endings.id = routes.ending_id WHERE choices.character_id = $1 AND endings.name = $2  ORDER BY choices.chapter, choices.sequence",
                [id, "Game Over / Death Ending"],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Game over ending retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No endings found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get unrequired love ending by character id
    router.get("/unrequitedloveend/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT choices.id, choices.chapter, choices.description, endings.name FROM choices INNER JOIN routes ON choices.id = routes.choice_id INNER JOIN endings ON endings.id = routes.ending_id WHERE choices.character_id = $1 AND endings.name = $2  ORDER BY choices.chapter, choices.sequence",
                [id, "Unrequited Love Ending"],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Unrequired Love ending retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No endings found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get default ending by character id
    router.get("/defaultend/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT choices.id, choices.chapter, choices.description, endings.name FROM choices INNER JOIN routes ON choices.id = routes.choice_id INNER JOIN endings ON endings.id = routes.ending_id WHERE choices.character_id = $1 AND endings.name = $2  ORDER BY choices.chapter, choices.sequence",
                [id, "Not Decided"],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Default ending retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No endings found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    return router;
}