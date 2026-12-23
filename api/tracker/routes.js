const express = require("express");

module.exports = (pool) => {
    const router = express.Router();

    // Assign Ending to Default Route
    router.put("/:id/:endingId", async (req, res) => {
        const { id, endingId } = req.params;
        const client = await pool.connect();
        try {
            //get all choice ids by char id
            const choiceIds = await client.query(
                "SELECT id FROM choices WHERE character_id = $1",
                [id],
            );

            if (choiceIds.rows.length > 0) {
                //get all types of endings
                const endings = await client.query(
                    "SELECT DISTINCT(ending_id) FROM routes WHERE choice_id = ANY($1)",
                    [choiceIds.rows.map((row) => row.id)],
                );
                const assignedEndings = endings.rows.map((row) => row.ending_id);

                //get all choices from default route
                const defaultRoute = await client.query(
                    "SELECT id FROM routes WHERE ending_id = $1",
                    [7],
                );

                if (defaultRoute.rows.length > 0) {
                    if (!assignedEndings.includes(Number(endingId))) {
                        //update route
                        const result = await client.query(
                            "UPDATE routes SET ending_id = $1 WHERE id = ANY($2) RETURNING *",
                            [endingId, defaultRoute.rows.map((row) => row.id)],
                        );
                        res.json({
                            status: "success",
                            data: result.rows,
                            message: "Route updated successfully",
                        });
                    } else {
                        res.json({
                            status: "failed",
                            message: "Ending already assigned to a route",
                        });
                    }
                } else {
                    res.json({
                        status: "failed",
                        message: "There are no routes yet",
                    });
                }
            } else {
                res.json({
                    status: "failed",
                    message: "This character does not have any routes.",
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