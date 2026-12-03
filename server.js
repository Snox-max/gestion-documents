const express = require("express");
const https = require('https');
const fs = require("fs");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const app = express();

app.use(express.json());
app.use(express.static("public"));

const sslOptions = {
    key: fs.readFileSync('./pki/server.key'),
    cert: fs.readFileSync('./pki/server.crt')
};

https.createServer(
    sslOptions,
    app
).listen(3443, () => {
    console.log(
      'https://localhost:3443'
    );
});

const USERS_FILE = "users.json";
const FILES_FILE = "files.json";

const SECRET_KEY = crypto
    .createHash("sha256")
    .update("MonSecretTP2024")
    .digest();

function encrypt(text) {

    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(
        "aes-256-cbc",
        SECRET_KEY,
        iv
    );

    let encrypted =
        cipher.update(text, "utf8", "hex");

    encrypted += cipher.final("hex");

    return iv.toString("hex") + ":" + encrypted;
}

function decrypt(text) {

    const parts = text.split(":");

    const iv = Buffer.from(parts[0], "hex");

    const encryptedText = parts[1];

    const decipher = crypto.createDecipheriv(
        "aes-256-cbc",
        SECRET_KEY,
        iv
    );

    let decrypted =
        decipher.update(
            encryptedText,
            "hex",
            "utf8"
        );

    decrypted += decipher.final("utf8");

    return decrypted;
}

function readUsers() {
    return JSON.parse(fs.readFileSync(USERS_FILE));
}

function readFiles() {
    return JSON.parse(fs.readFileSync(FILES_FILE));
}

function saveFiles(files) {
    fs.writeFileSync(
        FILES_FILE,
        JSON.stringify(files, null, 2)
    );
}

/* Authentification */

app.post("/login", async (req, res) => {

    const { username, password } = req.body;

    const users = readUsers();

    const user =
        users.find(
            u => u.username === username
        );

    if (!user) {

        return res.status(401).json({
            message: "Utilisateur inconnu"
        });
    }

    const validPassword =
        await bcrypt.compare(
            password,
            user.password
        );

    if (!validPassword) {

        return res.status(401).json({
            message: "Mot de passe incorrect"
        });
    }

    res.json({
        username: user.username,
        role: user.role
    });
});

/* Liste des fichiers */

app.get("/files", (req, res) => {

    const files = readFiles();

    const decryptedFiles =
        files.map(file => ({

            id: file.id,

            name: decrypt(file.name)

        }));

    res.json(decryptedFiles);

});

/* Ajout */

app.post("/files", (req, res) => {

    const files = readFiles();

    const newFile = {
        id: Date.now(),
        name: encrypt(req.body.name)
    };

    files.push(newFile);

    saveFiles(files);

    res.json(newFile);
});

/* Suppression */

app.delete("/files/:id", (req, res) => {

    let files = readFiles();

    files = files.filter(
        f => f.id != req.params.id
    );

    saveFiles(files);

    res.json({
        message: "Fichier supprimé"
    });
});

app.listen(3000, () => {
    console.log(
        "Serveur lancé : http://localhost:3000"
    );
});