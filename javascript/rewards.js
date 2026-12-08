document.addEventListener("DOMContentLoaded", () => {
  const challengeStorageKey = "revisionQuestChallenges";
  const rewardsList = document.getElementById("rewards-list");
  const emptyProgress = {
    completed: 0,
    totalXP: 0,
    challengeDays: new Set(),
    hasPerfectScore: false,
  };

  const rewards = [
    {
      id: "first-steps",
      title: "First Steps",
      description: "Complete your first challenge.",
      iconClass: "first-steps-icon",
      iconPath:
        "M12 3L14.8 8.7L21 9.6L16.5 14L17.6 20.2L12 17.3L6.4 20.2L7.5 14L3 9.6L9.2 8.7L12 3Z",
      isUnlocked: (progress) => progress.completed >= 1,
    },
    {
      id: "quick-learner",
      title: "Quick Learner",
      description: "Earn 100 challenge XP.",
      iconClass: "quick-learner-icon",
      iconPath: "M13 2L5 13H11L10 22L19 10H13L13 2Z",
      isUnlocked: (progress) => progress.totalXP >= 100,
    },
    {
      id: "streak",
      title: "Streak",
      description: "Complete challenges on 3 different days.",
      iconClass: "consistency-icon",
      iconPath:
        "M12 22C7.5 22 4 18.8 4 14.5C4 11.4 6 9 8 7C8 10 10 11 11 11.5C11 7.5 14 4 16 2C16 6 20 9.5 20 14.5C20 18.8 16.5 22 12 22Z",
      isUnlocked: (progress) => progress.challengeDays.size >= 3,
    },
    {
      id: "challenge-champion",
      title: "Challenge Champion",
      description: "Complete 5 challenges.",
      iconClass: "challenge-champion-icon",
      iconPath:
        "M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4M12 14v5M8 21h8M10 19h4",
      isUnlocked: (progress) => progress.completed >= 5,
    },
    {
      id: "perfect-score",
      title: "Perfect Score",
      description: "Get every question right in a challenge.",
      iconClass: "perfect-score-icon",
      iconPath:
        "M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 11a1 1 0 1 0 1 1M16 8l5-5",
      isUnlocked: (progress) => progress.hasPerfectScore,
    },
    {
      id: "xp-collector",
      title: "XP Collector",
      description: "Earn 250 challenge XP.",
      iconClass: "xp-collector-icon",
      iconPath:
        "M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20ZM15 8.5c-.7-.6-1.6-.9-2.7-.9-1.5 0-2.5.8-2.5 1.9 0 2.9 5.4 1.2 5.4 4.3 0 1.2-1.1 2.1-2.8 2.1-1.1 0-2.2-.4-3-1.1M12 6v12",
      isUnlocked: (progress) => progress.totalXP >= 250,
    },
  ];

  function readChallengeProgress() {
    let rawProgress;

    try {
      rawProgress = localStorage.getItem(challengeStorageKey);
    } catch (error) {
      console.error("Could not read saved challenge rewards.", error);
      return emptyProgress;
    }

    if (!rawProgress) {
      return emptyProgress;
    }

    let savedProgress;
    try {
      savedProgress = JSON.parse(rawProgress);
    } catch (error) {
      console.error("Saved challenge rewards are not valid JSON.", error);
      return emptyProgress;
    }

    if (
      !savedProgress ||
      typeof savedProgress !== "object" ||
      Array.isArray(savedProgress)
    ) {
      console.error("Saved challenge rewards have an invalid format.");
      return emptyProgress;
    }

    const history = Array.isArray(savedProgress.history)
      ? savedProgress.history.filter(
          (attempt) => attempt && typeof attempt === "object",
        )
      : [];
    const storedCount = Number(savedProgress.completed);
    const completed = Number.isFinite(storedCount)
      ? Math.max(0, storedCount, history.length)
      : history.length;
    const storedXP = Number(savedProgress.totalXP);
    const totalXP = Number.isFinite(storedXP) ? Math.max(0, storedXP) : 0;
    const challengeDays = new Set();

    history.forEach((attempt) => {
      if (typeof attempt.date !== "string") {
        return;
      }

      const completedAt = new Date(attempt.date);
      if (!Number.isNaN(completedAt.getTime())) {
        challengeDays.add(completedAt.toISOString().slice(0, 10));
      }
    });

    const hasPerfectScore = history.some((attempt) => {
      const score = Number(attempt.score);
      const total = Number(attempt.total);
      return Number.isFinite(total) && total > 0 && score === total;
    });

    return { completed, totalXP, challengeDays, hasPerfectScore };
  }

  function updateRewardStatus(card, reward, progress) {
    const unlocked = reward.isUnlocked(progress);
    const status = card.querySelector(".achievement-status");

    if (!status) {
      console.error(`Reward card "${reward.id}" is missing its status element.`);
      return;
    }

    status.textContent = unlocked ? "Unlocked" : "Not unlocked";
    status.classList.toggle("is-unlocked", unlocked);
    card.classList.toggle("is-unlocked", unlocked);
  }

  function createRewardCard(reward, progress) {
    const card = document.createElement("article");
    card.className = "achievement-card";
    card.dataset.rewardId = reward.id;

    const icon = document.createElement("div");
    icon.className = `achievement-icon ${reward.iconClass}`;
    icon.setAttribute("aria-hidden", "true");

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", reward.iconPath);
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.6");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    icon.appendChild(svg);

    const details = document.createElement("div");
    details.className = "achievement-details";

    const title = document.createElement("h3");
    title.textContent = reward.title;

    const description = document.createElement("p");
    description.textContent = reward.description;

    const status = document.createElement("span");
    status.className = "achievement-status";
    status.textContent = "Not unlocked";

    details.append(title, description, status);
    card.append(icon, details);
    updateRewardStatus(card, reward, progress);

    return card;
  }

  function renderRewards() {
    const progress = readChallengeProgress();

    if (rewardsList) {
      rewardsList.replaceChildren(
        ...rewards.map((reward) => createRewardCard(reward, progress)),
      );
    }

    document
      .querySelectorAll(".achievement-card[data-reward-id]")
      .forEach((card) => {
        const reward = rewards.find(
          (item) => item.id === card.dataset.rewardId,
        );
        if (reward) {
          updateRewardStatus(card, reward, progress);
        }
      });
  }

  renderRewards();

  window.addEventListener("storage", (event) => {
    if (event.key === challengeStorageKey) {
      renderRewards();
    }
  });
});
