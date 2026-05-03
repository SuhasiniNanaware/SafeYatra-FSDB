const express = require("express");
const app = express();

const db = require("./db");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

/* EJS SETUP */
app.set("view engine", "ejs");

/* LOGIN PAGE */
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/login.html");
});

/* DASHBOARD */
app.get("/dashboard", (req, res) => {
    res.sendFile(__dirname + "/public/dashboard.html");
});

/* REGISTER */
app.post("/register", (req, res) => {

    const { name, location } = req.body;

    db.query(
        "INSERT INTO tourists (name, location) VALUES (?, ?)",
        [name, location],
        (err, result) => {

            if (err) throw err;

            res.json({
                message: "Tourist Registered Successfully",
                tourist: {
                    id: result.insertId,
                    name,
                    location
                }
            });
        }
    );
});

/* UPDATE */
app.post("/update-location", (req, res) => {

    const { id, location } = req.body;

    db.query(
        "UPDATE tourists SET location=? WHERE id=?",
        [location, id],
        (err) => {
            if (err) throw err;

            res.json({ message: "Location Updated" });
        }
    );
});

/* DELETE */
app.get("/delete/:id", (req, res) => {

    db.query(
        "DELETE FROM tourists WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) throw err;
            res.redirect("/view");
        }
    );
});

/* SOS ALERT */
app.post("/sos", (req, res) => {

    const { id } = req.body;

    db.query(
        "SELECT location FROM tourists WHERE id=?",
        [id],
        (err, result) => {

            if (err) throw err;

            if (result.length === 0) {
                return res.json({ message: "Tourist not found" });
            }

            const location = result[0].location;

            db.query(
                "INSERT INTO sos_alerts (tourist_id, location) VALUES (?, ?)",
                [id, location],
                (err) => {

                    if (err) throw err;

                    res.json({
                        message: "🚨 SOS Alert Sent Successfully!"
                    });
                }
            );
        }
    );
});

/* VIEW TOURISTS (EJS) */
app.get("/view", (req, res) => {

    db.query("SELECT * FROM tourists", (err, result) => {
        if (err) throw err;

        res.render("view", { tourists: result });
    });

});

/* VIEW SOS ALERTS */
app.get("/view-sos", (req, res) => {

    db.query("SELECT * FROM sos_alerts", (err, result) => {
        if (err) throw err;

        res.render("sos", { sos: result });
    });

});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});