const express = require("express");

module.exports = (pool) => {
    const router = express.Router();

    // Get All Characters by GameId
    router.get("/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT * FROM characters WHERE game_id = $1",
                [id],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Characters retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No characters have been added yet",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get Single Character by CharacterId
    router.get("/single/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT * FROM characters WHERE id = $1",
                [id],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Character retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No character found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Add Character to Game
    router.post("/:id", async (req, res) => {
        // const { id } = req.params;
        const { name, voice_actor, personality, rating, description, game_id } = req.body;
        const client = await pool.connect();

        try {
            // //check if character with username already exists
            // const characterExist = await client.query(
            //     "SELECT * FROM characters WHERE name = $1 AND game_id = $2",
            //     [name, id],
            // );

            // if (!characterExist.rows.length > 0) {
            const result = await client.query(
                "INSERT INTO characters (name, voice_actor, personality, description, rating, game_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
                [name, voice_actor, personality, description, rating, game_id],
            );
            res.json({
                status: "success",
                data: result.rows[0],
                message: "New character added successfully",
            });
            // } else {
            //     res.json({
            //         status: "failed",
            //         message: "Character already exists",
            //     });
            // }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Update Character by CharacterId
    router.put(`/:id`, async (req, res) => {
        const { id } = req.params;
        const { voice_actor, personality, review, rating } = req.body;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "UPDATE characters SET voice_actor = $1, personality = $2, review = $3, rating = $4 WHERE id = $5 RETURNING *",
                [voice_actor, personality, review, rating, id],
            );
            res.json({
                status: "success",
                data: result.rows[0],
                message: "Character updated successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Delete Character by CharacterId
    router.delete("/:id", async (req, res) => {
        const { id } = req.params;
        const client = await pool.connect();
        try {
            //get all choices by char id
            const choices = await client.query(
                "SELECT id FROM choices WHERE character_id = $1",
                [id],
            );

            //if char id has some routes
            if (choices.rows.length > 0) {
                //delete routes with the choice ids
                await client.query("DELETE FROM routes WHERE choice_id = ANY($1)", [
                    choices.rows.map((row) => row.id),
                ]);
                //delete choices with the char id
                await client.query("DELETE FROM choices WHERE character_id = $1", [id]);
            }

            //delete character
            const result = await client.query("DELETE FROM characters WHERE id = $1", [
                id,
            ]);
            res.json({
                status: "success",
                message: "Character deleted successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    return router;
}