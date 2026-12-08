document.addEventListener("DOMContentLoaded", () => {
  const progressBar = document.getElementById("learning-progress");
  const progressText = document.getElementById("learning-progress-text");
  const completedTopicsText = document.getElementById("completed-topics");
  const totalPointsText = document.getElementById("total-points");
  const accuracyText = document.getElementById("accuracy");
  const fallbackTopicCount = 20;

  function getStorageKeys() {
    const activeCourseId =
      localStorage.getItem("revisionQuestCourse") || "computer-science";

    return {
      progress:
        activeCourseId === "computer-science"
          ? "revisionQuestProgress"
          : `revisionQuestProgress:${activeCourseId}`,
      summary:
        activeCourseId === "computer-science"
          ? "revisionQuestProgressSummary"
          : `revisionQuestProgressSummary:${activeCourseId}`,
    };
  }

  function readStoredObject(key) {
    const rawValue = localStorage.getItem(key);
    if (!rawValue) {
      return null;
    }

    try {
      const value = JSON.parse(rawValue);
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        console.error(`Saved learning progress "${key}" has an invalid format.`);
        return null;
      }

      return value;
    } catch (error) {
      console.error(`Could not parse saved learning progress "${key}".`, error);
      return null;
    }
  }

  function getProgressSummary(keys) {
    const summary = readStoredObject(keys.summary);
    const completedCount = Number(summary && summary.completedCount);
    const totalCount = Number(summary && summary.totalCount);
    const percentage = Number(summary && summary.percentage);

    if (
      Number.isFinite(completedCount) &&
      Number.isFinite(totalCount) &&
      totalCount > 0 &&
      Number.isFinite(percentage)
    ) {
      return {
        completedCount: Math.max(0, Math.min(completedCount, totalCount)),
        totalCount,
        percentage: Math.max(0, Math.min(percentage, 100)),
      };
    }

    const progress = readStoredObject(keys.progress) || {};
    const completed = Object.values(progress).filter(
      (topic) => topic && topic.completed === true,
    ).length;

    return {
      completedCount: Math.min(completed, fallbackTopicCount),
      totalCount: fallbackTopicCount,
      percentage: Math.round(
        (Math.min(completed, fallbackTopicCount) / fallbackTopicCount) * 100,
      ),
    };
  }

  function getAttemptPercentage(attempt) {
    if (!attempt || typeof attempt !== "object") {
      return null;
    }

    const storedPercentage = Number(attempt.percentage);
    if (
      attempt.percentage !== null &&
      attempt.percentage !== "" &&
      Number.isFinite(storedPercentage) &&
      storedPercentage >= 0 &&
      storedPercentage <= 100
    ) {
      return storedPercentage;
    }

    const score = Number(attempt.score);
    const total = Number(attempt.total);
    if (
      Number.isFinite(score) &&
      Number.isFinite(total) &&
      total > 0 &&
      score >= 0 &&
      score <= total
    ) {
      return (score / total) * 100;
    }

    return null;
  }

  function renderProgress(keys) {
    if (!progressBar || !progressText || !completedTopicsText) {
      console.error("Dashboard progress elements were not found.");
      return;
    }

    const summary = getProgressSummary(keys);
    progressBar.value = summary.percentage;
    progressBar.textContent = `${summary.percentage}%`;
    progressText.textContent = `${summary.percentage}%`;
    completedTopicsText.textContent =
      `${summary.completedCount}/${summary.totalCount}`;
  }

  function renderLearningStats(keys) {
    if (!totalPointsText || !accuracyText) {
      console.error("Dashboard learning-stat elements were not found.");
      return;
    }

    const challengeData =
      readStoredObject("revisionQuestChallenges") || {};
    const challengeXP = Number(challengeData.totalXP);
    const totalPoints =
      Number.isFinite(challengeXP) && challengeXP > 0
        ? Math.round(challengeXP)
        : 0;
    const percentages = [];

    const addAttempts = (attempts) => {
      if (!Array.isArray(attempts)) {
        return;
      }

      attempts.forEach((attempt) => {
        const percentage = getAttemptPercentage(attempt);
        if (percentage !== null) {
          percentages.push(percentage);
        }
      });
    };

    addAttempts(challengeData.history);

    const progress = readStoredObject(keys.progress) || {};
    Object.values(progress).forEach((topic) => {
      addAttempts(topic && topic.quiz && topic.quiz.history);
    });

    const accuracy = percentages.length
      ? Math.round(
          percentages.reduce((total, percentage) => total + percentage, 0) /
            percentages.length,
        )
      : 0;

    totalPointsText.textContent = String(totalPoints);
    accuracyText.textContent = `${accuracy}%`;
  }

  function renderDashboard() {
    const keys = getStorageKeys();
    renderProgress(keys);
    renderLearningStats(keys);
  }

  renderDashboard();

  window.addEventListener("storage", (event) => {
    const keys = getStorageKeys();
    if (
      event.key === "revisionQuestCourse" ||
      event.key === keys.progress ||
      event.key === keys.summary ||
      event.key === "revisionQuestChallenges" ||
      event.key === null
    ) {
      renderDashboard();
    }
  });
});
