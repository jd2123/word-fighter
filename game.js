// word lists - split by difficulty
// easy ones (4-6 letters)
let easyWrds = [
    "code", "loop", "data", "node", "push", "pull", "bash", "type", "void",
    "null", "char", "byte", "heap", "sort", "link", "ping", "boot", "hash",
    "swap", "fork", "flex", "grid", "font", "form", "bind", "call", "logs",
    "rust", "curl", "file", "path", "pipe", "root", "user", "host", "scan",
    "load", "dump", "seed", "core", "flag", "lock", "dock", "mock", "test",
    "lint", "hook", "prop", "blob", "math", "debug", "array", "class",
    "fetch", "async", "query", "cache", "route", "parse", "event", "stack",
    "input", "index", "token", "pixel", "proxy", "react",
    "server", "syntax", "string", "return", "import", "export", "python",
    "socket", "kernel", "module", "sprite", "binary", "render", "object",
    "border", "margin", "script", "coding"
];

// medium ones (7-9 letters)
let medWrds = [
    "boolean", "integer", "runtime", "console", "compile", "backend",
    "library", "package", "element", "browser", "gateway", "network",
    "handler", "encrypt", "session", "storage", "express", "headers",
    "request", "routing", "payload", "parsing", "testing", "caching",
    "logging", "hosting", "pointer", "cluster", "webpack", "angular",
    "promise", "feature", "database", "function", "frontend", "debugger",
    "iterator", "template", "viewport", "variable", "protocol", "terminal",
    "operator", "register", "feedback", "modifier", "compiler", "abstract",
    "platform", "security", "overflow", "component", "framework",
    "algorithm", "exception", "interface", "primitive", "namespace",
    "rendering", "container", "websocket", "animation", "threading",
    "reference", "developer", "inspector"
];

// hard ones (10+ letters)
let hardWrds = [
    "javascript", "middleware", "responsive", "deployment", "controller",
    "stylesheet", "repository", "breakpoint", "initialize", "typescript",
    "inheritance", "abstraction", "polymorphism", "application",
    "programming", "engineering", "development", "environment",
    "constructor", "compression", "interpreter", "performance",
    "asynchronous", "cybersecurity", "architecture", "encapsulation",
    "optimization", "authentication", "concatenation", "serialization"
];

let score = 0;
let hp = 5;
let gameOn = false;
let uname = "";
let spawnTimer = null;

// speed stuff
let fallSpd = 2;
let spawnDelay = 2000;
let wrdCnt = 0; // tracks total spawned for speed scaling

// stats tracking
let wrdsHit = 0;
let wrdsMissed = 0;
let streak = 0;
let bestStreak = 0;
let gameStartTime = null;
let totalChars = 0;
let reactionTimes = [];
let usedWrds = []; // so words dont repeat


// grab the elements we need
let gameArea = document.getElementById("gameArea");
let inputBox = document.getElementById("inputBox");
let scoreTxt = document.getElementById("score");
let heartBox = document.getElementById("hearts");
let playerNameEl = document.getElementById("playerName");


// -------- SCREEN SWITCHING --------

document.getElementById("joinBtn").addEventListener("click", function()
{
    let nameVal = document.getElementById("usernameInput").value.trim();

    if (nameVal === "")
    {
        alert("Enter a username first!");
        return;
    }

    uname = nameVal;
    playerNameEl.innerText = uname;

    document.getElementById("usernameScreen").classList.add("hidden");
    document.getElementById("gameScreen").classList.remove("hidden");

    loadLeaderboard();
});

document.getElementById("playAgainBtn").addEventListener("click", function()
{
    document.getElementById("gameOverScreen").classList.add("hidden");
    document.getElementById("gameScreen").classList.remove("hidden");

    resetGame();
});


// -------- HEARTS DISPLAY --------

function drawHearts()
{
    let str = "";
    for (let i = 0; i < hp; i++)
    {
        str += "❤️";
    }
    for (let i = hp; i < 5; i++)
    {
        str += "🖤";
    }
    heartBox.innerText = str;
}


// -------- DIFFICULTY STUFF --------

function getWordList()
{
    if (score >= 200)
    {
        return hardWrds;
    }
    else if (score >= 100)
    {
        return medWrds;
    }
    else
    {
        return easyWrds;
    }
}

// check if we need to speed things up
// happens every 8 words regardless of tier
function checkSpeedUp()
{
    if (wrdCnt % 8 === 0 && wrdCnt > 0)
    {
        fallSpd += 0.3;
        if (spawnDelay > 800)
        {
            spawnDelay -= 150;
        }
        console.log("speed up! fall:" + fallSpd + " delay:" + spawnDelay);

        // restart the timer with new delay
        clearInterval(spawnTimer);
        spawnTimer = setInterval(function()
        {
            if (gameOn) spawnWord();
        }, spawnDelay);
    }
}


// -------- GAME LOGIC --------

document.getElementById("startBtn").addEventListener("click", function()
{
    if (gameOn) return;
    resetGame();
    startGame();
});

function resetGame()
{
    score = 0;
    hp = 5;
    gameOn = false;
    fallSpd = 2;
    spawnDelay = 2000;
    wrdCnt = 0;

    // reset stats
    wrdsHit = 0;
    wrdsMissed = 0;
    streak = 0;
    bestStreak = 0;
    totalChars = 0;
    reactionTimes = [];
    usedWrds = [];
    gameStartTime = null;

    scoreTxt.innerText = score;
    drawHearts();
    gameArea.innerHTML = "";
    inputBox.value = "";
}

function startGame()
{
    gameOn = true;
    gameStartTime = Date.now();
    inputBox.focus();

    spawnTimer = setInterval(function()
    {
        if (gameOn)
        {
            spawnWord();
        }
    }, spawnDelay);

    spawnWord(); // drop one right away so player doesnt wait
}

function spawnWord()
{
    let curList = getWordList();

    // filter out words already used
    let available = [];
    for (let i = 0; i < curList.length; i++)
    {
        if (usedWrds.indexOf(curList[i]) === -1)
        {
            available.push(curList[i]);
        }
    }

    // if we used all the words in this tier, reset
    if (available.length === 0)
    {
        // clear used words that belong to this tier so they can come back
        for (let i = usedWrds.length - 1; i >= 0; i--)
        {
            if (curList.indexOf(usedWrds[i]) !== -1)
            {
                usedWrds.splice(i, 1);
            }
        }
        available = curList;
        console.log("tier words reset, all used up");
    }

    let randIdx = Math.floor(Math.random() * available.length);
    let word = available[randIdx];
    usedWrds.push(word);

    let el = document.createElement("div");
    el.className = "word";
    el.innerText = word;

    // random x but keep it inside the box
    let maxLeft = gameArea.offsetWidth - (word.length * 12); // rough estimate lol
    if (maxLeft < 10) maxLeft = 10;
    el.style.left = Math.floor(Math.random() * maxLeft) + "px";
    el.style.top = "0px";

    el.dataset.spawnTime = Date.now();

    gameArea.appendChild(el);
    wrdCnt++;

    checkSpeedUp();
    fallWord(el);
}

function fallWord(el)
{
    let curSpd = fallSpd; // capture speed for this particular word
    let interval = setInterval(function()
    {
        if (!gameOn)
        {
            clearInterval(interval);
            return;
        }

        let top = parseInt(el.style.top);
        el.style.top = (top + curSpd) + "px";

        // hit the bottom
        if (top > gameArea.offsetHeight - 20)
        {
            clearInterval(interval);
            el.remove();
            missWord();
        }
    }, 25);

    el.dataset.intervalId = interval;
}

function missWord()
{
    if (!gameOn) return;

    wrdsMissed++;
    streak = 0;
    hp--;
    drawHearts();

    console.log("missed! hp left: " + hp);

    if (hp <= 0)
    {
        endGame();
    }
}

function endGame()
{
    gameOn = false;
    clearInterval(spawnTimer);

    // clear leftover falling words
    let leftover = document.querySelectorAll(".word");
    for (let i = 0; i < leftover.length; i++)
    {
        clearInterval(parseInt(leftover[i].dataset.intervalId));
        leftover[i].remove();
    }

    // show GAME OVER in the game area
    let overlay = document.createElement("div");
    overlay.id = "goOverlay";
    overlay.innerHTML = "<span>GAME OVER</span>";
    gameArea.appendChild(overlay);

    // ---- calculate all the stats ----
    let timePlayed = (Date.now() - gameStartTime) / 1000;
    let timeMin = timePlayed / 60;

    let wpm = 0;
    if (timeMin > 0)
    {
        wpm = Math.round((totalChars / 5) / timeMin);
    }

    let accuracy = 0;
    let totalAttempts = wrdsHit + wrdsMissed;
    if (totalAttempts > 0)
    {
        accuracy = Math.round((wrdsHit / totalAttempts) * 100);
    }

    // average reaction time
    let avgReaction = 0;
    if (reactionTimes.length > 0)
    {
        let sum = 0;
        for (let i = 0; i < reactionTimes.length; i++)
        {
            sum += reactionTimes[i];
        }
        avgReaction = Math.round(sum / reactionTimes.length);
    }

    // format time as 1m 05s
    let mins = Math.floor(timePlayed / 60);
    let secs = Math.floor(timePlayed % 60);
    let timeStr = mins + "m " + (secs < 10 ? "0" : "") + secs + "s";

    // wait a bit so player sees the game over overlay
    setTimeout(function()
    {
        document.getElementById("gameScreen").classList.add("hidden");
        document.getElementById("gameOverScreen").classList.remove("hidden");

        document.getElementById("finalScore").innerText = "You scored " + score + " points!";
        document.getElementById("statWrds").innerText = wrdsHit;
        document.getElementById("statWpm").innerText = wpm + " WPM";
        document.getElementById("statAcc").innerText = accuracy + "%";
        document.getElementById("statStreak").innerText = bestStreak;
        document.getElementById("statTime").innerText = timeStr;
        document.getElementById("statReaction").innerText = avgReaction + "ms";

        saveScore(wpm, accuracy);
        loadLeaderboard();
    }, 1500);
}


// -------- TYPING INPUT --------

inputBox.addEventListener("input", function()
{
    let typed = inputBox.value.trim().toLowerCase();
    if (typed === "") return;

    let wordEls = document.querySelectorAll(".word");

    for (let i = 0; i < wordEls.length; i++)
    {
        let el = wordEls[i];

        if (el.innerText.toLowerCase() === typed)
        {
            // got it!
            clearInterval(parseInt(el.dataset.intervalId));

            // track reaction time
            let spawnT = parseInt(el.dataset.spawnTime);
            let reactionT = Date.now() - spawnT;
            reactionTimes.push(reactionT);

            el.classList.add("matched");
            setTimeout(function() { el.remove(); }, 120);

            score += 10;
            totalChars += typed.length;
            wrdsHit++;
            streak++;
            if (streak > bestStreak) bestStreak = streak;

            scoreTxt.innerText = score;
            inputBox.value = "";

            console.log("hit! score:" + score + " streak:" + streak);
            break;
        }
    }
});


// -------- BACKEND STUFF --------

function saveScore(wpm, acc)
{
    fetch("http://localhost:3000/score", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: uname,
            score: score,
            wpm: wpm,
            accuracy: acc
        })
    })
    .then(function(res)
    {
        return res.json();
    })
    .then(function(data)
    {
        console.log("score saved:", data);
    })
    .catch(function(err)
    {
        console.log("couldnt save score:", err);
    });
}

function loadLeaderboard()
{
    fetch("http://localhost:3000/leaderboard")
    .then(function(res)
    {
        return res.json();
    })
    .then(function(data)
    {
        let list = document.getElementById("leaderboardList");
        list.innerHTML = "";

        if (data.length === 0)
        {
            list.innerHTML = "<li>No scores yet!</li>";
            return;
        }

        for (let i = 0; i < data.length; i++)
        {
            let li = document.createElement("li");
            let wpmTxt = data[i].wpm ? " (" + data[i].wpm + " WPM)" : "";
            li.innerHTML = "<span>" + (i + 1) + ". " + data[i].username + wpmTxt + "</span><span>" + data[i].score + "</span>";
            list.appendChild(li);
        }
    })
    .catch(function(err)
    {
        console.log("leaderboard error:", err);
    });
}

// TODO: maybe add sound effects later?
// tried using new Audio("hit.mp3") but it was laggy and i dont have good sounds anyway
