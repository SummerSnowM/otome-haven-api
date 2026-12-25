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

    // Add Character(s) to Game
    router.post("/", async (req, res) => {
        const { game_id, rating } = req.body;
        // Accepts a list of characters, or a single character as before
        const characters = req.body.characters ?? [req.body];
        const client = await pool.connect();

        try {
            await client.query("BEGIN"); // save all of them, or none
            const ids = [];

            for (const c of characters) {
                const result = await client.query(
                    "INSERT INTO characters (name, voice_actor, personality, description, rating, romance_rating, plot_rating, status, game_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id",
                    [c.name, c.voice_actor, c.personality, c.description, c.rating ?? rating ?? 0, c.romance_rating ?? 0, c.plot_rating ?? 0, req.body.status, game_id],
                );
                ids.push(result.rows[0].id);
            }

            await client.query("COMMIT");
            res.json({
                status: "success",
                data: ids,
                message: "Characters added successfully",
            });
        } catch (error) {
            await client.query("ROLLBACK");
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Update Character by CharacterId
    // router.put(`/:id`, async (req, res) => {
    //     const { id } = req.params;
    //     const { voice_actor, personality, review, rating } = req.body;
    //     const client = await pool.connect();
    //     try {
    //         const result = await client.query(
    //             "UPDATE characters SET voice_actor = $1, personality = $2, review = $3, rating = $4 WHERE id = $5 RETURNING *",
    //             [voice_actor, personality, review, rating, id],
    //         );
    //         res.json({
    //             status: "success",
    //             data: result.rows[0],
    //             message: "Character updated successfully",
    //         });
    //     } catch (error) {
    //         console.error(error.message);
    //         res.status(500).json({ message: error.message });
    //     } finally {
    //         client.release();
    //     }
    // });

    // Update Character's Progress Status
    router.put(`/status/:id`, async (req, res) => {
        const { id } = req.params;
        const { status } = req.body;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "UPDATE characters SET status = $1 WHERE id = $2",
                [status, id],
            );
            res.json({
                status: "success",
                message: "Character's Progress Status updated successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    })

    // Update Character Description
    router.put(`/description/:id`, async (req, res) => {
        const { id } = req.params;
        const { rating, romanceRating, plotRating, description } = req.body;
        const client = await pool.connect();
        try {
            const result = await client.query("UPDATE characters SET rating = $1, romance_rating = $2, plot_rating = $3, description = $4 WHERE id = $5",
                [rating, romanceRating, plotRating, description, id]
            );
            res.json({
                status: "success",
                message: "Character's Description updated successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    })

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