const express = require("express");

module.exports = (pool) => {
    const router = express.Router();

    // Add New Chapter to Character
    router.post("/:id", async (req, res) => {
        const { id } = req.params;
        const { chapter, description } = req.body;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "INSERT INTO choices (chapter, description, sequence, character_id) VALUES ($1, $2, $3, $4) RETURNING *",
                [chapter, description, 1, id],
            );
            res.json({
                status: "success",
                data: result.rows,
                message: "New chapter added successfully",
            });

            //assign ending to the chapter / choice (associative table)
            const ending = await client.query(
                "INSERT INTO routes (choice_id, ending_id) VALUES ($1, $2) RETURNING *",
                [result.rows[0].id, 7],
            );
            res.json({
                status: "success",
                data: ending.rows,
                message: "Route created successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Add New Description to Chapter
    router.post("/description/:id", async (req, res) => {
        const { id } = req.params;
        const { description, chapter } = req.body;
        const client = await pool.connect();
        try {
            //get latest sequence number
            const lastNum = await client.query(
                "SELECT MAX(sequence) FROM choices WHERE chapter = $1 AND character_id = $2",
                [chapter, id],
            );

            //add new description
            const result = await client.query(
                "INSERT INTO choices (chapter, description, sequence, character_id) VALUES ($1, $2, $3, $4) RETURNING *",
                [chapter, description, lastNum.rows[0].max + 1, id],
            );

            //add new route
            const route = await client.query(
                "INSERT INTO routes (choice_id, ending_id) VALUES ($1, $2) RETURNING *",
                [result.rows[0].id, 7],
            );

            //success message
            res.json({
                status: "success",
                data: result.rows[0],
                message: "New description added successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Update Description by Choice Id
    router.put("/description/:id", async (req, res) => {
        const { id } = req.params;
        const { description } = req.body;
        const client = await pool.connect();
        try {
            const result = await client.query(
                "UPDATE choices SET description = $1 WHERE id = $2 RETURNING *",
                [description, id],
            );
            res.json({
                status: "success",
                data: result.rows[0],
                message: "Description updated successfully",
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({ message: error.message });
        } finally {
            client.release();
        }
    });

    // Delete Chapter by Character Id
    router.delete("/:id/:chapter", async (req, res) => {
        const { id, chapter } = req.params;
        const client = await pool.connect();
        try {
            //get choice ids of the chapter
            const choiceIds = await client.query(
                "SELECT id FROM choices WHERE character_id = $1 AND chapter = $2",
                [id, chapter],
            );

            //delete routes of the chapter
            await client.query("DELETE FROM routes WHERE choice_id = ANY($1)", [
                choiceIds.rows.map((row) => row.id),
            ]);

            //delete chapter
            const result = await client.query(
                "DELETE FROM choices WHERE chapter = $1 AND character_id = $2",
                [chapter, id],
            );
            res.json({
                status: "success",
                message: "Chapter deleted successfully",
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