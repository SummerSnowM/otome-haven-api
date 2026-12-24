const express = require("express");

// Get Game Collection by UserId
module.exports = (pool) => {
    const router = express.Router();
    router.get("/:id", async (req, res) => {
        const client = await pool.connect();
        const { id } = req.params;
        try {
            const result = await client.query(
                "SELECT * FROM games WHERE user_id = $1",
                [id],
            );
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "All games retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No games registered for this account",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Get Single Game by GameId
    router.get("/single/:id", async (req, res) => {
        const client = await pool.connect();
        const { id } = req.params;
        try {
            const result = await client.query("SELECT * FROM games WHERE id = $1", [
                id,
            ]);
            if (result.rows.length > 0) {
                res.json({
                    status: "success",
                    data: result.rows,
                    message: "Game retrieved successfully",
                });
            } else {
                res.json({
                    status: "success",
                    message: "No game found",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Add Game to Collection
    router.post("/", async (req, res) => {
        const client = await pool.connect();
        // const { id } = req.params;
        const { name, developer, genre, platform, synopsis, rating, status, playtime, user_id } = req.body;
        try {
            //check if game already exist under this account
            const gameExist = await client.query(
                "SELECT * FROM games WHERE name = $1 AND user_id = $2",
                [name, user_id],
            );

            // If Game does not exist under the account, add it to the collection
            if (!gameExist.rows.length > 0) {
                const result = await client.query(
                    "INSERT INTO games (name, developer, genre, platform, synopsis, rating, status, playtime, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
                    [name, developer, genre, platform, synopsis, rating, status, playtime, user_id],
                );
                res.json({
                    status: "success",
                    data: result.rows[0].id,
                    message: "New game added successfully",
                });
            } else {
                res.json({
                    status: "failed",
                    message: " Game already exists",
                });
            }
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Delete Game from Collection
    router.delete("/:id", async (req, res) => {
        const client = await pool.connect();
        const { id } = req.params;
        try {
            //get all characters by game id
            const characters = await client.query(
                "SELECT id FROM characters WHERE game_id = $1",
                [id],
            );

            //if there is characters
            if (characters.rows.length > 0) {
                //check if the characters have choices
                const choices = await client.query(
                    "SELECT id FROM choices WHERE character_id = ANY($1)",
                    [characters.rows.map((row) => row.id)],
                );

                //if there are choices in those characters
                if (choices.rows.length > 0) {
                    //delete routes with the choice ids
                    await client.query("DELETE FROM routes WHERE choice_id = ANY($1)", [
                        choices.rows.map((row) => row.id),
                    ]);
                    //delete choices with the char ids
                    await client.query("DELETE FROM choices WHERE character_id = ANY($1)", [
                        characters.rows.map((row) => row.id),
                    ]);
                }

                //delete characters with the game id
                await client.query("DELETE FROM characters WHERE game_id = $1", [id]);
            }

            const result = await client.query("DELETE FROM games WHERE id = $1", [id]);
            res.json({
                status: "success",
                message: "Game deleted successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Update Game Status
    router.put("/status/:id", async (req, res) => {
        const client = await pool.connect();
        const { id } = req.params;
        const { status } = req.body;
        try {
            await client.query("UPDATE games SET status = $1 WHERE id = $2",
                [status, id],
            );
            res.json({
                status: "success",
                message: "Game's Status Updated Successfully.'",
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    })

    // Update Game's Playtime Hours
    router.put("/hours/:id", async (req, res) => {
        const client = await pool.connect();
        const { id } = req.params;
        const { hours } = req.body;
        try {
            await client.query("UPDATE games SET playtime = $1 WHERE id = $2",
                [hours, id],
            );
            res.json({
                status: "success",
                message: "Game's Playtime Hours Updated Successfully.'",
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    })

    return router;
};

