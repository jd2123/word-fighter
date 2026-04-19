const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 3000;
const SCORES_FILE = "./scores.json";

app.use(cors());
app.use(express.json());
app.use(express.static("./"));


// read scores from file
function readScores()
{
    if (!fs.existsSync(SCORES_FILE))
    {
        return [];
    }
    let raw = fs.readFileSync(SCORES_FILE, "utf-8");
    return JSON.parse(raw);
}

// write scores to file
function writeScores(scores)
{
    fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2));
}


// GET /leaderboard - top 10
app.get("/leaderboard", function(req, res)
{
    let scores = readScores();

    scores.sort(function(a, b) { return b.score - a.score; });
    let top10 = scores.slice(0, 10);

    res.json(top10);
});

// POST /score - save a new score
app.post("/score", function(req, res)
{
    let username = req.body.username;
    let score = req.body.score;
    let wpm = req.body.wpm || 0;
    let accuracy = req.body.accuracy || 0;

    if (!username || score === undefined)
    {
        return res.status(400).json({ error: "need username and score" });
    }

    let scores = readScores();

    scores.push({
        username: username,
        score: score,
        wpm: wpm,
        accuracy: accuracy
    });
    writeScores(scores);

    res.json({ message: "Score saved!" });
});

app.listen(PORT, function()
{
    console.log("server running on http://localhost:" + PORT);
});
