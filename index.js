let express = require("express");
let path = require("path");

const { Pool } = require("pg");
const cors = require("cors");
require("dotenv").config();

let app = express();
app.use(cors({
  origin: ['http://localhost:5173', 'https://otome-haven.vercel.app'],
}))
app.use(express.json());

const DATABASE_URL = process.env.VITE_DATABASE_URL;

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

const createGamesRouter = require("./api/games");
const createCharactersRouter = require("./api/characters");
const createChapterRouter = require("./api/tracker/chapter");
const createRoutesRouter = require("./api/tracker/routes");
const createEndingsRouter = require("./api/tracker/endings");
const createCloudinaryRouter = require("./api/services/cloudinary");
app.use("/games", createGamesRouter(pool));
app.use("/characters", createCharactersRouter(pool));
app.use("/chapter", createChapterRouter(pool));
app.use("/routes", createRoutesRouter(pool));
app.use("/endings", createEndingsRouter(pool));
app.use("/cloudinary", createCloudinaryRouter(pool));

async function getPostgresVersion() {
  const client = await pool.connect();
  try {
    const result = await client.query("SELECT version()");
    console.log(result.rows);
  } catch (error) {
    console.error(error);
  } finally {
    client.release();
  }
}

getPostgresVersion();

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "/index.html"));
});

app.listen(5000, () => {
  console.log("Express server initialized");
});
