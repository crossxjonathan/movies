const express = require("express");
const pool = require("../model/db");
const auth = require("../middleware/auth.middleware");
const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  const movies = await pool.query("SELECT * FROM movies WHERE userId=$1", [req.user.id]);
  res.json(movies.rows);
});

router.get("/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM movies WHERE id=$1 AND userId=$2", [req.params.id, req.user.id]);
  res.json(result.rows[0]);
});

router.post("/", async (req, res) => {
  const { title, description } = req.body;
  const imdb = await fetch(`http://www.omdbapi.com/?t=${title}&apikey=${process.env.OMDB_API_KEY}`).then(r => r.json());
  const result = await pool.query(
    "INSERT INTO movies (title, description, imdbRating, userId) VALUES ($1,$2,$3,$4) RETURNING *",
    [title, description, imdb.imdbRating || "N/A", req.user.id]
  );
  res.json(result.rows[0]);
});

router.put("/:id", async (req, res) => {
  const { title, description } = req.body;
  let imdbRating = null;
  if (title) {
    const imdb = await fetch(`http://www.omdbapi.com/?t=${title}&apikey=${process.env.OMDB_API_KEY}`).then(r => r.json());
    imdbRating = imdb.imdbRating || "N/A";
  }
  const result = await pool.query(
    "UPDATE movies SET title=$1, description=$2, imdbRating=$3 WHERE id=$4 AND userId=$5 RETURNING *",
    [title, description, imdbRating, req.params.id, req.user.id]
  );
  res.json(result.rows[0]);
});

router.delete("/:id", async (req, res) => {
  await pool.query("DELETE FROM movies WHERE id=$1 AND userId=$2", [req.params.id, req.user.id]);
  res.json({ msg: "Deleted" });
});

module.exports = router;
