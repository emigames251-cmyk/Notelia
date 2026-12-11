
let currentUser = null;
let users = JSON.parse(localStorage.getItem("notelia_users") || "[]");
let homework = JSON.parse(localStorage.getItem("notelia_homework") || "[]");
let news = JSON.parse(localStorage.getItem("notelia_news") || "[]");
let polls = JSON.parse(localStorage.getItem("notelia_polls") || "[]");

let invitations = JSON.parse(localStorage.getItem("notelia_invitations") || '["NOTELIA2026"]');

function save() {
  localStorage.setItem("notelia_users", JSON.stringify(users));
  localStorage.setItem("notelia_homework", JSON.stringify(homework));
  localStorage.setItem("notelia_news", JSON.stringify(news));
  localStorage.setItem("notelia_polls", JSON.stringify(polls));
  localStorage.setItem("notelia_invitations", JSON.stringify(invitations));
}

function switchAuth() {
  const login = document.getElementById("loginForm");
  const register = document.getElementById("registerForm");
  const registering = register.classList.contains("hidden");

  login.classList.toggle("hidden", registering);
  register.classList.toggle("hidden", !registering);

  document.getElementById("authTitle").textContent =
    registering ? "Créer un compte." : "Bienvenue.";

  document.getElementById("authSubtitle").textContent =
    registering ? "Rejoignez votre espace NOTELIA." : "Connectez-vous à votre compte.";

  document.getElementById("switchText").innerHTML =
    registering
      ? 'Déjà un compte ? <a onclick="switchAuth()">Se connecter</a>'
      : 'Pas encore de compte ? <a onclick="switchAuth()">Créer un compte</a>';

  message("");
}

function message(text) {
  document.getElementById("authMessage").textContent = text;
}

function register() {
  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim().toLowerCase();
  const code = document.getElementById("registerCode").value.trim();
  const password = document.getElementById("registerPassword").value;

  if (!name || !email || !password || !code) return message("Veuillez remplir tous les champs.");
  if (!email.includes("@")) return message("Adresse e-mail invalide.");
  if (password.length < 8) return message("Le mot de passe doit contenir 8 caractères minimum.");
  if (users.some(u => u.email === email)) return message("Cette adresse possède déjà un compte.");
  if (!invitations.includes(code)) return message("Code d'invitation invalide ou déjà utilisé.");

  invitations = invitations.filter(x => x !== code);

  users.push({
    name,
    email,
    password,
    role: "student",
    className: "Aucune classe attribuée"
  });

  save();
  message("Compte créé ! Connectez-vous maintenant.");
  switchAuth();
}

function login() {
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) return message("Identifiants incorrects.");

  currentUser = user;
  localStorage.setItem("notelia_session", user.email);
  enterApp();
}

function enterApp() {
  document.getElementById("auth").classList.add("hidden");
  document.getElementById("username").textContent = currentUser.name;
  document.getElementById("welcome").textContent = currentUser.name;
  document.getElementById("userrole").textContent = roleName(currentUser.role);
  document.getElementById("avatar").textContent = currentUser.name[0].toUpperCase();
  document.getElementById("headerAvatar").textContent = currentUser.name[0].toUpperCase();
  document.getElementById("profileInfo").textContent = currentUser.name + " — " + roleName(currentUser.role);
  document.getElementById("className").textContent = currentUser.className;

  document.querySelectorAll(".teacher-only").forEach(el => {
    el.classList.toggle("hidden", !["teacher", "admin"].includes(currentUser.role));
  });

  render();
}

function roleName(role) {
  return ({student:"Élève",teacher:"Professeur",admin:"Administrateur"})[role] || "Membre";
}

function logout() {
  currentUser = null;
  localStorage.removeItem("notelia_session");
  document.getElementById("auth").classList.remove("hidden");
  document.getElementById("loginForm").classList.remove("hidden");
  document.getElementById("registerForm").classList.add("hidden");
  message("");
}

function showPage(id, button) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  document.querySelectorAll(".nav").forEach(b => b.classList.remove("active"));
  if (button) button.classList.add("active");

  const names = {
    home:"Tableau de bord",
    homework:"Cahier de textes",
    news:"Informations",
    polls:"Sondages",
    class:"Ma classe",
    settings:"Paramètres"
  };

  document.getElementById("pageName").textContent = names[id];
}

function addHomework() {
  const title = prompt("Titre du devoir :");
  if (!title) return;

  const subject = prompt("Matière :") || "Général";
  const date = prompt("Date limite (ex. 2026-12-20) :") || "";

  homework.unshift({title, subject, date, author:currentUser.name});
  save();
  render();
}

function addNews() {
  const title = prompt("Titre de l'information :");
  if (!title) return;

  const content = prompt("Contenu de l'information :");
  if (content === null) return;

  news.unshift({title, content, author:currentUser.name});
  save();
  render();
}

function addPoll() {
  const question = prompt("Question du sondage :");
  if (!question) return;

  const raw = prompt("Propositions séparées par des virgules :");
  if (!raw) return;

  const options = raw.split(",").map(x => x.trim()).filter(Boolean);
  if (options.length < 2) return alert("Il faut au moins deux propositions.");

  polls.unshift({
    question,
    options,
    votes: {},
    voters: [],
    author:currentUser.name
  });

  save();
  render();
}

function vote(index, option) {
  const poll = polls[index];

  if (poll.voters.includes(currentUser.email)) {
    return alert("Vous avez déjà voté.");
  }

  poll.votes[option] = (poll.votes[option] || 0) + 1;
  poll.voters.push(currentUser.email);

  save();
  render();
}

function render() {
  document.getElementById("homeworkCount").textContent = homework.length;
  document.getElementById("newsCount").textContent = news.length;
  document.getElementById("pollCount").textContent = polls.length;

  const homeworkHTML = homework.map(x => `
    <article class="card">
      <h3>${safe(x.title)}</h3>
      <p>${safe(x.subject)} · ${safe(x.date || "Sans date limite")}</p>
      <small>Publié par ${safe(x.author)}</small>
    </article>
  `).join("");

  document.getElementById("homeworkList").innerHTML =
    homeworkHTML || "<div class='panel'>Aucun devoir pour le moment.</div>";

  document.getElementById("homePreview").innerHTML =
    homework.slice(0, 3).map(x => `<p>${safe(x.title)} — ${safe(x.subject)}</p>`).join("<br>") ||
    "Aucun devoir pour le moment.";

  const newsHTML = news.map(x => `
    <article class="card">
      <h3>${safe(x.title)}</h3>
      <p>${safe(x.content)}</p>
      <small>Publié par ${safe(x.author)}</small>
    </article>
  `).join("");

  document.getElementById("newsList").innerHTML =
    newsHTML || "<div class='panel'>Aucune information.</div>";

  document.getElementById("newsPreview").innerHTML =
    news.slice(0, 2).map(x => `<p>${safe(x.title)}</p>`).join("<br>") ||
    "Aucune information.";

  document.getElementById("pollList").innerHTML = polls.map((p, i) => `
    <article class="card">
      <h3>${safe(p.question)}</h3>
      ${p.options.map(option => `
        <button class="primary" style="margin:5px" onclick="vote(${i},'${safe(option)}')">
          ${safe(option)} (${p.votes[option] || 0})
        </button>
      `).join("")}
      <small>${p.voters.length} vote(s)</small>
    </article>
  `).join("") || "<div class='panel'>Aucun sondage pour le moment.</div>";
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}

document.getElementById("date").textContent =
  new Date().toLocaleDateString("fr-FR", {
    weekday:"long", day:"numeric", month:"long"
  });

const savedEmail = localStorage.getItem("notelia_session");
if (savedEmail) {
  currentUser = users.find(u => u.email === savedEmail) || null;
}

if (currentUser) enterApp();
else document.getElementById("auth").classList.remove("hidden");

render();
