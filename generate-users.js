const bcrypt = require("bcrypt");

async function generateUsers() {

    const users = [
        {
            username: "admin",
            password: await bcrypt.hash("admin123", 10),
            role: "admin"
        },
        {
            username: "editor",
            password: await bcrypt.hash("editor123", 10),
            role: "editor"
        },
        {
            username: "reader",
            password: await bcrypt.hash("reader123", 10),
            role: "reader"
        }
    ];

    console.log(JSON.stringify(users, null, 2));
}

generateUsers();