require("dotenv").config();
const express = require("express");
const app = express();
const port = process.env.PORT;
const cors = require("cors");
const authRoutes = require("./route/auth.route");
const movieRoutes = require("./route/movie.route");

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/movies", movieRoutes);

app.listen(port, () => {
    console.log(`Server running in ${port}`);
});


