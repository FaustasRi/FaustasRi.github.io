(() => {
  "use strict";

  const statuses = ["planned", "learning", "completed"];
  const statusLabels = {
    planned: "Planuojama",
    learning: "Mokomasi",
    completed: "Atlikta"
  };
  const storageKey = "faustas-competency-progress-v1";
  const skills = [
    { id: "python", name: "Python programavimas", status: "learning", xp: 80 },
    { id: "javascript", name: "JavaScript programavimas", status: "planned", xp: 50 },
    { id: "sql", name: "SQL duomenų bazės", status: "learning", xp: 55 },
    { id: "data-analysis", name: "Duomenų analizė", status: "completed", xp: 60 },
    { id: "machine-learning", name: "Mašininis mokymasis", status: "planned", xp: 70 },
    { id: "git-github", name: "Git ir GitHub", status: "completed", xp: 30 },
    { id: "html-css", name: "HTML ir CSS", status: "completed", xp: 40 },
    { id: "data-visualization", name: "Duomenų vizualizacija (Matplotlib)", status: "planned", xp: 45 }
  ];

  const columns = {
    planned: {
      list: document.querySelector("#planned-skills"),
      count: document.querySelector("#planned-count"),
      emptyMessage: "Kol kas įgūdžių neplanuojama."
    },
    learning: {
      list: document.querySelector("#learning-skills"),
      count: document.querySelector("#learning-count"),
      emptyMessage: "Šiuo metu naujų įgūdžių nesimokoma."
    },
    completed: {
      list: document.querySelector("#completed-skill-list"),
      count: document.querySelector("#completed-count"),
      emptyMessage: "Atliktų įgūdžių dar nėra."
    }
  };

  const board = document.querySelector("#skill-board");
  const saveStatus = document.querySelector("#save-status");
  const levelAvatar = document.querySelector("#level-avatar");

  function restoreStatuses() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "null");
      if (!saved || saved.version !== 1 || !saved.statuses || typeof saved.statuses !== "object") return;

      skills.forEach((skill) => {
        const savedStatus = saved.statuses[skill.id];
        if (statuses.includes(savedStatus)) skill.status = savedStatus;
      });
      saveStatus.textContent = "Atkurta šiame įrenginyje išsaugota įgūdžių pažanga.";
    } catch {
      saveStatus.textContent = "Naršyklės saugykla nepasiekiama; pažanga bus rodoma iki puslapio uždarymo.";
    }
  }

  function saveStatuses() {
    const savedStatuses = Object.fromEntries(skills.map((skill) => [skill.id, skill.status]));

    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, statuses: savedStatuses }));
      saveStatus.textContent = "Pažanga išsaugota šiame įrenginyje.";
    } catch {
      saveStatus.textContent = "Nepavyko išsaugoti pažangos naršyklėje.";
    }
  }

  function createSkillCard(skill) {
    const card = document.createElement("article");
    card.className = `skill-card skill-card-${skill.status}`;

    const cardHeader = document.createElement("div");
    cardHeader.className = "skill-card-header";

    const name = document.createElement("h4");
    name.textContent = skill.name;

    const xpBadge = document.createElement("span");
    xpBadge.className = "skill-xp-badge";
    xpBadge.textContent = `${skill.xp} XP`;
    xpBadge.setAttribute("aria-label", `${skill.xp} patirties taškų`);

    const label = document.createElement("label");
    label.className = "skill-status-label";
    label.htmlFor = `status-${skill.id}`;
    label.textContent = "Būsena";

    const select = document.createElement("select");
    select.className = "form-select skill-status-select";
    select.id = `status-${skill.id}`;
    select.dataset.skillId = skill.id;
    select.setAttribute("aria-label", `${skill.name} būsena`);

    statuses.forEach((status) => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = statusLabels[status];
      option.selected = skill.status === status;
      select.append(option);
    });

    cardHeader.append(name, xpBadge);
    card.append(cardHeader, label, select);
    return card;
  }

  function renderSkillBoard() {
    const counts = { planned: 0, learning: 0, completed: 0 };
    Object.values(columns).forEach(({ list }) => list.replaceChildren());

    skills.forEach((skill) => {
      const column = columns[skill.status];
      column.list.append(createSkillCard(skill));
      counts[skill.status] += 1;
    });

    statuses.forEach((status) => {
      const column = columns[status];
      column.count.textContent = String(counts[status]);
      if (counts[status] === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "skill-empty-state";
        emptyMessage.textContent = column.emptyMessage;
        column.list.append(emptyMessage);
      }
    });
  }

  function getLevelInfo(xp) {
    if (xp >= 300) {
      return { level: 4, rank: "Profesionalas", start: 300, next: 300, progress: 100 };
    }
    if (xp >= 150) {
      return { level: 3, rank: "Specialistas", start: 150, next: 300, progress: ((xp - 150) / 150) * 100 };
    }
    if (xp >= 50) {
      return { level: 2, rank: "Praktikantas", start: 50, next: 150, progress: ((xp - 50) / 100) * 100 };
    }
    return { level: 1, rank: "Pradedantysis", start: 0, next: 50, progress: (xp / 50) * 100 };
  }

  function updateAvatar(level) {
    let avatarPath;
    let avatarDescription;

    if (level === 1) {
      avatarPath = "assets/img/competency-level-1.svg";
      avatarDescription = "1 lygio personažas: pradedantysis";
    } else if (level === 2) {
      avatarPath = "assets/img/competency-level-2.svg";
      avatarDescription = "2 lygio personažas: praktikantas";
    } else if (level === 3) {
      avatarPath = "assets/img/competency-level-3.svg";
      avatarDescription = "3 lygio personažas: specialistas";
    } else {
      avatarPath = "assets/img/competency-level-4.svg";
      avatarDescription = "4 lygio personažas: profesionalas";
    }

    levelAvatar.src = avatarPath;
    levelAvatar.alt = avatarDescription;
  }

  function updateProgress() {
    const completedSkills = skills.filter((skill) => skill.status === "completed");
    const totalXp = completedSkills.reduce((sum, skill) => sum + skill.xp, 0);
    const levelInfo = getLevelInfo(totalXp);
    const completedPercent = Math.round((completedSkills.length / skills.length) * 100);
    const progressPercent = Math.max(0, Math.min(100, levelInfo.progress));

    document.querySelector("#total-xp").textContent = String(totalXp);
    document.querySelector("#total-skills").textContent = String(skills.length);
    document.querySelector("#completed-skills").textContent = String(completedSkills.length);
    document.querySelector("#completed-percent").textContent = `${completedPercent}%`;
    document.querySelector("#current-rank").textContent = levelInfo.rank;
    document.querySelector("#current-level").textContent = String(levelInfo.level);

    const rankDescriptions = {
      1: "Pradedu kaupti dirbtinio intelekto ir programavimo žinias.",
      2: "Nuosekliai kaupiu dirbtinio intelekto ir programavimo žinias.",
      3: "Savarankiškai taikau įgytas žinias sudėtingesnėse užduotyse.",
      4: "Tvirtai taikau kompetencijas ir nuolat keliu savo profesinį lygį."
    };
    document.querySelector("#rank-description").textContent = rankDescriptions[levelInfo.level];

    const progressLabel = levelInfo.level === 4
      ? `Maksimalus lygis pasiektas · ${totalXp} XP`
      : `${totalXp - levelInfo.start} iš ${levelInfo.next - levelInfo.start} XP iki ${levelInfo.level + 1} lygio`;
    document.querySelector("#level-progress-label").textContent = progressLabel;
    document.querySelector("#level-progress-percent").textContent = `${Math.round(progressPercent)}%`;

    const progressBar = document.querySelector("#level-progress");
    progressBar.setAttribute("aria-valuenow", String(Math.round(progressPercent)));
    progressBar.setAttribute("aria-valuetext", progressLabel);
    document.querySelector("#level-progress-fill").style.width = `${progressPercent}%`;

    updateAvatar(levelInfo.level);
    updateAchievements(levelInfo.level, completedSkills.length);
  }

  function createAchievementCard(achievement) {
    const wrapper = document.createElement("div");
    wrapper.className = "col-md-4";

    const card = document.createElement("article");
    card.className = `achievement-card ${achievement.unlocked ? "is-unlocked" : "is-locked"}`;

    const icon = document.createElement("span");
    icon.className = "achievement-icon";
    icon.setAttribute("aria-hidden", "true");
    const iconGlyph = document.createElement("i");
    iconGlyph.className = `bi ${achievement.icon}`;
    icon.append(iconGlyph);

    const text = document.createElement("div");
    text.className = "achievement-copy";
    const title = document.createElement("h3");
    title.textContent = achievement.title;
    const description = document.createElement("p");
    description.textContent = achievement.description;

    const badge = document.createElement("span");
    badge.className = "achievement-state";
    badge.textContent = achievement.unlocked ? "Atrakintas" : "Užrakintas";

    text.append(title, description);
    card.append(icon, text, badge);
    wrapper.append(card);
    return wrapper;
  }

  function updateAchievements(level, completedCount) {
    const achievements = [
      {
        title: "Įgūdžių atradėjas",
        description: "Atlik bent 1 įgūdį.",
        icon: "bi-stars",
        unlocked: completedCount >= 1
      },
      {
        title: "Įgūdžių meistras",
        description: "Atlik bent 4 įgūdžius.",
        icon: "bi-award",
        unlocked: completedCount >= 4
      },
      {
        title: "Įgūdžių ekspertas",
        description: "Pasiek 4 lygį.",
        icon: "bi-trophy",
        unlocked: level === 4
      }
    ];

    document.querySelector("#achievement-list").replaceChildren(...achievements.map(createAchievementCard));
  }

  function updateModule() {
    renderSkillBoard();
    updateProgress();
  }

  board.addEventListener("change", (event) => {
    const control = event.target;
    if (!(control instanceof HTMLSelectElement)) return;

    const skill = skills.find((item) => item.id === control.dataset.skillId);
    if (!skill || !statuses.includes(control.value)) return;

    skill.status = control.value;
    saveStatuses();
    updateModule();
    document.querySelector(`#status-${skill.id}`)?.focus();
  });

  restoreStatuses();
  updateModule();
})();
