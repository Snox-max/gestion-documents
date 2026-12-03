let currentUser = null;

async function login() {

    const username =
        document.getElementById("username").value;

    const password =
        document.getElementById("password").value;

    const response = await fetch("/login", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            username,
            password
        })
    });

    if (!response.ok) {

        alert("Erreur connexion");

        return;
    }

    currentUser = await response.json();

    document.getElementById("login").style.display =
        "none";

    document.getElementById("app").style.display =
        "block";

    document.getElementById("welcome").innerText =
        `Bienvenue ${currentUser.username}
        (${currentUser.role})`;

    if (currentUser.role === "reader") {

        document.getElementById("addZone")
            .style.display = "none";
    }

    loadFiles();
}

async function loadFiles() {

    const response = await fetch("/files");

    const files = await response.json();

    const list =
        document.getElementById("fileList");

    list.innerHTML = "";

    files.forEach(file => {

        const li =
            document.createElement("li");

        li.innerHTML = file.name;

        if (currentUser.role === "admin") {

            const btn =
                document.createElement("button");

            btn.innerText = "Supprimer";

            btn.onclick = () =>
                deleteFile(file.id);

            li.appendChild(btn);
        }

        list.appendChild(li);
    });
}

async function addFile() {

    const name =
        document.getElementById("newFile").value;

    if (!name) return;

    await fetch("/files", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            name
        })
    });

    document.getElementById("newFile").value = "";

    loadFiles();
}

async function deleteFile(id) {

    await fetch(`/files/${id}`, {
        method: "DELETE"
    });

    loadFiles();
}