document.addEventListener("DOMContentLoaded", () => {
  const performancePage = document.getElementById("performance");

  if (!performancePage) {
    console.error("Performance page was not found.");
    return;
  }

  // THE 20 TOPIC MAP LESSONS
  const lessons = [
    ["introduction-to-web-development", "Introduction to Web Development"],
    ["html-document-structure", "HTML Document Structure"],
    ["headings-paragraphs-links", "Headings, Paragraphs and Links"],
    ["images-lists-tables", "Images, Lists and Tables"],
    ["forms-semantic-html", "Forms and Semantic HTML"],
    ["introduction-to-css", "Introduction to CSS"],
    ["selectors-and-properties", "Selectors and Properties"],
    ["colours-typography-backgrounds", "Colours, Typography and Backgrounds"],
    ["the-css-box-model", "The CSS Box Model"],
    ["flexbox-grid-responsive-design", "Flexbox, Grid and Responsive Design"],
    ["variables-and-data-types", "Variables and Data Types"],
    ["operators-and-expressions", "Operators and Expressions"],
    ["conditionals-and-loops", "Conditionals and Loops"],
    ["functions", "Functions"],
    ["dom-manipulation-and-events", "DOM Manipulation and Events"],
    ["connecting-html-css-javascript", "Connecting HTML, CSS and JavaScript"],
    ["building-interactive-components", "Building Interactive Components"],
    ["form-validation", "Form Validation"],
    ["git-and-github-basics", "Git and GitHub Basics"],
    ["final-responsive-website-project", "Final Responsive Website Project"],
  ].map(([id, title]) => ({ id, title }));

  // ICONS: INLINE SVG, NO EXTERNAL LIBRARY REQUIRED
  function getIcon(name) {
    const icons = {
      book: `
        <path d="M12 7v14"/>
        <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13"/>
        <path d="M3 18a2 2 0 0 0 2 2h3a4 4 0 0 1 4 4"/>
        <path d="M21 18a2 2 0 0 1-2 2h-3a4 4 0 0 0-4 4"/>
      `,
      quiz: `
        <rect x="4" y="4" width="16" height="18" rx="2"/>
        <path d="M9 4.5h6"/>
        <path d="m8 12 2 2 4-4"/>
        <path d="M8 18h8"/>
      `,
      target: `
        <circle cx="12" cy="12" r="9"/>
        <circle cx="12" cy="12" r="5"/>
        <circle cx="12" cy="12" r="1"/>
      `,
      trophy: `
        <path d="M8 21h8"/>
        <path d="M12 17v4"/>
        <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/>
        <path d="M7 6H4v2a4 4 0 0 0 4 4"/>
        <path d="M17 6h3v2a4 4 0 0 1-4 4"/>
      `,
      zap: `
        <path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z"/>
      `,
    };

    return `
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        ${icons[name] || ""}
      </svg>
    `;
  }

  // SAFELY READ LOCAL STORAGE
  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.warn(`Could not read ${key}.`, error);
      return fallback;
    }
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character],
    );
  }

  function asNumber(value) {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function formatDate(value) {
    const date = new Date(value);

    if (!value || Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  }

  function challengeName(key) {
    return (
      {
        daily: "Daily Challenge",
        quickQuiz: "Quick Quiz",
        brainTeaser: "Brain Teaser",
        topicChallenge: "Topic Challenge",
        mastery: "Mastery Challenge",
      }[key] ||
      key ||
      "Challenge"
    );
  }

  // READ EXISTING LEARNING RECORDS
  const topicData = readStorage("revisionQuestProgress", {});
  const challengeData = readStorage("revisionQuestChallenges", {
    completed: 0,
    totalXP: 0,
    history: [],
  });

  const topics = topicData && typeof topicData === "object" ? topicData : {};

  const challengeHistory = Array.isArray(challengeData.history)
    ? challengeData.history
    : [];

  // TOPIC STATISTICS
  const completedLessons = lessons.filter((lesson) => {
    return Boolean(topics[lesson.id]?.completed);
  }).length;

  const progressPercentage = Math.round(
    (completedLessons / lessons.length) * 100,
  );

  // QUIZ STATISTICS
  const quizHistory = [];

  let quizAttempts = 0;

  lessons.forEach((lesson) => {
    const quiz = topics[lesson.id]?.quiz || {};
    const history = Array.isArray(quiz.history) ? quiz.history : [];

    quizAttempts += Math.max(Number(quiz.attempts) || 0, history.length);

    history.forEach((attempt) => {
      const percentage = asNumber(attempt.percentage);

      if (percentage !== null) {
        quizHistory.push({
          title: lesson.title,
          percentage,
          date: attempt.date,
        });
      }
    });
  });

  const averageQuizScore = quizHistory.length
    ? Math.round(
        quizHistory.reduce((sum, item) => {
          return sum + item.percentage;
        }, 0) / quizHistory.length,
      )
    : null;

  // CHALLENGE STATISTICS
  const challengesCompleted = Math.max(
    Number(challengeData.completed) || 0,
    challengeHistory.length,
  );

  const challengeXP = Number(challengeData.totalXP) || 0;

  // TOPIC PERFORMANCE DATA

  const topicRows = lessons.map((lesson) => {
    const progress = topics[lesson.id] || {};
    const quiz = progress.quiz || {};
    const history = Array.isArray(quiz.history) ? quiz.history : [];

    const latest = history.length ? history[history.length - 1] : null;
    const latestScore = asNumber(latest?.percentage);

    const attempts = Math.max(Number(quiz.attempts) || 0, history.length);

    let status = "Not started";

    const hasStarted =
      progress.videoCompleted ||
      progress.exerciseCompleted ||
      progress.quizCompleted ||
      attempts > 0 ||
      Number(progress.attempts) > 0;

    if (progress.completed) {
      status = "Completed";
    } else if (hasStarted) {
      status = "In progress";
    }

    return {
      title: lesson.title,
      status,
      latestScore,
      attempts,
    };
  });

  // CHALLENGE HISTORY DATA

  const challengeRows = [...challengeHistory].reverse().map((attempt) => {
    return {
      challenge: challengeName(attempt.challenge),
      score: Number(attempt.score) || 0,
      total: Number(attempt.total) || 0,
      percentage: asNumber(attempt.percentage),
      xp: Number(attempt.xp) || 0,
      date: formatDate(attempt.date),
    };
  });

  // RECENT ACTIVITY DATA

  const recentActivity = [
    ...quizHistory.map((item) => ({
      type: "Topic Quiz",
      title: item.title,
      result: `${item.percentage}%`,
      date: item.date,
    })),

    ...challengeHistory.map((item) => ({
      type: "Challenge",
      title: challengeName(item.challenge),
      result: `${asNumber(item.percentage) ?? 0}% · +${Number(item.xp) || 0} XP`,
      date: item.date,
    })),
  ]
    .sort((a, b) => {
      return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0);
    })
    .slice(0, 8);
  const activityHTML = recentActivity.length
    ? `
      <div class="performance-activity-list">
        ${recentActivity
          .map(
            (item) => `
          <article class="performance-activity-item">
            <div class="performance-activity-details">
              <span class="performance-activity-type">
                ${escapeHTML(item.type)}
              </span>

              <h4>${escapeHTML(item.title)}</h4>

              <p>${escapeHTML(formatDate(item.date))}</p>
            </div>

            <strong>${escapeHTML(item.result)}</strong>
          </article>
        `,
          )
          .join("")}
      </div>
    `
    : `
      <p class="performance-empty">
        Your recent learning activities will appear here.
      </p>
    `;
  // REVISION COACH - USE QUIZ MISTAKES AND LEARNING HISTORY

  const coachInsights = lessons.map((lesson) => {
    const progress = topics[lesson.id] || {};
    const quiz = progress.quiz || {};
    const history = Array.isArray(quiz.history) ? quiz.history : [];

    const latestAttempt = history.length ? history[history.length - 1] : null;

    const latestScore = asNumber(latestAttempt?.percentage);

    // Read actual mistakes saved by the Topic Map quiz.
    const missedQuestions = Array.isArray(latestAttempt?.incorrectQuestions)
      ? latestAttempt.incorrectQuestions
      : Array.isArray(quiz.latestMistakes)
        ? quiz.latestMistakes
        : [];

    return {
      id: lesson.id,
      title: lesson.title,
      completed: Boolean(progress.completed),
      attempts: Math.max(Number(quiz.attempts) || 0, history.length),
      latestScore,
      latestAttemptDate: latestAttempt?.date || null,
      missedQuestions,
    };
  });

  // Give priority to topics with actual incorrect answers.
  const topicsWithMistakes = coachInsights
    .filter((topic) => topic.missedQuestions.length > 0)
    .sort((a, b) => {
      return (
        b.missedQuestions.length - a.missedQuestions.length ||
        (a.latestScore ?? 100) - (b.latestScore ?? 100)
      );
    });

  // Fallback for older attempts without saved mistake details.
  const weakTopics = coachInsights
    .filter((topic) => topic.latestScore !== null && topic.latestScore < 70)
    .sort((a, b) => a.latestScore - b.latestScore);

  const unfinishedTopics = coachInsights.filter((topic) => !topic.completed);

  let coachRecommendation = null;
  let coachReason = "";

  if (topicsWithMistakes.length > 0) {
    coachRecommendation = topicsWithMistakes[0];

    coachReason = `Your latest quiz attempt had ${coachRecommendation.missedQuestions.length} incorrect question(s). Let's review them.`;
  } else if (weakTopics.length > 0) {
    coachRecommendation = weakTopics[0];

    coachReason = `Your latest quiz score was ${coachRecommendation.latestScore}%. Revisiting this topic may help strengthen your understanding.`;
  } else if (unfinishedTopics.length > 0) {
    coachRecommendation = unfinishedTopics[0];

    coachReason =
      coachRecommendation.attempts > 0
        ? "You're still working through this topic. Continue your learning here."
        : "You haven't completed this topic yet. It could be a good next step.";
  } else {
    const scoredTopics = coachInsights
      .filter((topic) => topic.latestScore !== null)
      .sort((a, b) => a.latestScore - b.latestScore);

    if (scoredTopics.length > 0) {
      coachRecommendation = scoredTopics[0];
      coachReason =
        "You've completed your topics. A quick review of this quiz result could help reinforce what you've learned.";
    }
  }

  // Create the suggested revision plan.
  let coachDraft = "";

  if (coachRecommendation) {
    if (coachRecommendation.missedQuestions.length > 0) {
      const mistakeDetails = coachRecommendation.missedQuestions
        .map((mistake, index) => {
          const selected = Array.isArray(mistake.selectedAnswers)
            ? mistake.selectedAnswers.join(", ")
            : "No answer";

          const correct = Array.isArray(mistake.correctAnswers)
            ? mistake.correctAnswers.join(", ")
            : "Not available";

          return (
            `${index + 1}. ${mistake.question}\n` +
            `My answer: ${selected}\n` +
            `Correct answer: ${correct}\n` +
            `Explanation: ${mistake.explanation || "Review this question again."}`
          );
        })
        .join("\n\n");

      coachDraft =
        `I will revise ${coachRecommendation.title}.\n\n` +
        `These are the questions I need to review:\n\n` +
        `${mistakeDetails}\n\n` +
        `After reviewing these explanations, I will retake the quiz.`;
    } else {
      coachDraft =
        `I will revise ${coachRecommendation.title}.\n\n` +
        `${coachReason}\n\n` +
        `I will review the lesson materials and practise before moving on.`;
    }
  }

  // Check whether this exact recommendation was previously accepted.
  const coachStorageKey = "revisionQuestCoach";
  const savedCoachData = readStorage(coachStorageKey, {});

  const acceptedRecommendation =
    savedCoachData?.acceptedTopicId === coachRecommendation?.id &&
    (savedCoachData?.acceptedAttemptDate ?? null) ===
      (coachRecommendation?.latestAttemptDate ?? null);

  // BUILD THE PERFORMANCE PAGE
  // POPULATE EXISTING HTML ELEMENTS

  function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
      element.textContent = value;
    }
  }

  // OVERALL LEARNING PROGRESS

  setText("progress-percentage", `${progressPercentage}%`);

  setText(
    "progress-caption",
    `${completedLessons} of ${lessons.length} lessons completed`,
  );

  const progressFill = document.getElementById("progress-fill");
  const progressTrack = document.getElementById("progress-track");

  if (progressFill) {
    progressFill.style.width = `${progressPercentage}%`;
  }

  if (progressTrack) {
    progressTrack.setAttribute("aria-valuenow", progressPercentage);
  }

  // FIVE SUMMARY CARDS

  setText("completed-lessons-number", completedLessons);
  setText("completed-lessons-total", `/ ${lessons.length}`);

  setText("quiz-attempts-value", quizAttempts);

  setText(
    "average-quiz-score-value",
    averageQuizScore === null ? "—" : `${averageQuizScore}%`,
  );

  setText("challenges-completed-value", challengesCompleted);
  setText("challenge-xp-value", challengeXP);

  // TOPIC PERFORMANCE TABLE

  const topicPerformanceBody = document.getElementById(
    "topic-performance-rows",
  );

  const topicTemplate = document.getElementById(
    "topic-performance-row-template",
  );

  if (topicPerformanceBody && topicTemplate) {
    topicPerformanceBody.replaceChildren();

    topicRows.forEach((topic) => {
      const row = topicTemplate.content.cloneNode(true);

      row.querySelector('[data-field="title"]').textContent = topic.title;

      const statusElement = row.querySelector('[data-field="status"]');

      statusElement.textContent = topic.status;
      statusElement.className = `performance-status ${topic.status.toLowerCase().replace(/\s+/g, "-")}`;

      row.querySelector('[data-field="latest-score"]').textContent =
        topic.latestScore === null ? "—" : `${topic.latestScore}%`;

      row.querySelector('[data-field="attempts"]').textContent = topic.attempts;

      topicPerformanceBody.appendChild(row);
    });
  }

  // CHALLENGE HISTORY TABLE

  const challengeHistoryBody = document.getElementById(
    "challenge-history-rows",
  );

  const challengeTemplate = document.getElementById(
    "challenge-history-row-template",
  );

  const challengeEmptyState = document.getElementById(
    "challenge-history-empty",
  );

  if (challengeHistoryBody && challengeTemplate) {
    challengeHistoryBody.replaceChildren();

    if (challengeRows.length === 0) {
      if (challengeEmptyState) {
        challengeEmptyState.hidden = false;
        challengeHistoryBody.appendChild(challengeEmptyState);
      }
    } else {
      if (challengeEmptyState) {
        challengeEmptyState.hidden = true;
      }

      challengeRows.forEach((challenge) => {
        const row = challengeTemplate.content.cloneNode(true);

        row.querySelector('[data-field="challenge"]').textContent =
          challenge.challenge;

        row.querySelector('[data-field="score"]').textContent =
          `${challenge.score}/${challenge.total}` +
          (challenge.percentage === null ? "" : ` (${challenge.percentage}%)`);

        row.querySelector('[data-field="xp"]').textContent =
          `+${challenge.xp} XP`;

        row.querySelector('[data-field="date"]').textContent = challenge.date;

        challengeHistoryBody.appendChild(row);
      });
    }
  }

  // RECENT ACTIVITY

  const activityList = document.getElementById("recent-activity-list");

  const activityEmptyState = document.getElementById("recent-activity-empty");

  const activityTemplate = document.getElementById(
    "performance-activity-template",
  );

  if (activityList && activityTemplate) {
    activityList.replaceChildren();

    if (activityEmptyState) {
      activityEmptyState.hidden = recentActivity.length > 0;
    }

    recentActivity.forEach((activity) => {
      const item = activityTemplate.content.cloneNode(true);

      item.querySelector('[data-field="type"]').textContent = activity.type;

      item.querySelector('[data-field="title"]').textContent = activity.title;

      item.querySelector('[data-field="date"]').textContent = formatDate(
        activity.date,
      );

      item.querySelector('[data-field="result"]').textContent = activity.result;

      activityList.appendChild(item);
    });
  }

  // REVISION COACH DISPLAY

  const coachContent = document.getElementById("coach-recommendation-content");

  const coachEmptyState = document.getElementById("coach-empty-state");

  const coachDraftField = document.getElementById("coach-draft");

  const coachDraftArea = document.getElementById("coach-draft-area");

  const coachAcceptedState = document.getElementById("coach-accepted-state");

  if (coachRecommendation) {
    coachContent.hidden = false;
    coachEmptyState.hidden = true;

    setText("coach-topic-title", coachRecommendation.title);
    setText("coach-reason", coachReason);

    if (acceptedRecommendation) {
      coachDraftArea.hidden = true;
      coachAcceptedState.hidden = false;

      setText("coach-accepted-draft", savedCoachData.draft || coachDraft);
    } else {
      coachDraftArea.hidden = false;
      coachAcceptedState.hidden = true;

      coachDraftField.value = coachDraft;
    }
  } else {
    coachContent.hidden = true;
    coachEmptyState.hidden = false;
  }

  // ACCEPT REVISION COACH PLAN

  const acceptCoachButton = document.getElementById(
    "accept-coach-recommendation",
  );

  if (acceptCoachButton && coachRecommendation && !acceptedRecommendation) {
    acceptCoachButton.addEventListener("click", () => {
      const draftText = coachDraftField.value.trim();

      if (!draftText) {
        coachDraftField.focus();
        return;
      }

      const acceptedData = {
        acceptedTopicId: coachRecommendation.id,
        acceptedTopicTitle: coachRecommendation.title,
        acceptedAttemptDate: coachRecommendation.latestAttemptDate,
        draft: draftText,
        acceptedAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem(coachStorageKey, JSON.stringify(acceptedData));
      } catch (error) {
        console.warn("Could not save the revision plan.", error);
        return;
      }

      coachDraftArea.hidden = true;
      coachAcceptedState.hidden = false;

      setText("coach-accepted-draft", draftText);
    });
  }

  console.log("Revision Quest Performance page loaded successfully.");

  console.log("Revision Quest Performance page loaded successfully.");


  // ==========================================
  // REVISION QUEST AI TUTOR
  // ==========================================

  const tutorForm = document.getElementById("coach-tutor-form");
  const tutorQuestion = document.getElementById("coach-tutor-question");
  const tutorMessages = document.getElementById("coach-tutor-messages");
  const tutorSendButton = document.getElementById("coach-tutor-send");

  const tutorHistory = [];

  if (tutorForm && tutorQuestion && tutorMessages) {
    tutorForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const question = tutorQuestion.value.trim();

      if (!question) return;

      const previousHistory = [...tutorHistory];

      // Display the learner's question
      const userMessage = document.createElement("p");
      userMessage.className = "coach-tutor-user-message";
      userMessage.textContent = question;
      tutorMessages.appendChild(userMessage);

      tutorHistory.push({
        role: "user",
        text: question
      });

      tutorQuestion.value = "";

      if (tutorSendButton) {
        tutorSendButton.disabled = true;
        tutorSendButton.textContent = "Thinking...";
      }

      try {
        const response = await fetch("/api/coach", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            mode: "tutor",
            message: question,
            history: previousHistory,
            progress: coachInsights.map(topic => ({
              topic: topic.title,
              completed: topic.completed,
              attempts: topic.attempts,
              latestScore: topic.latestScore,
              missedQuestions: topic.missedQuestions
            }))
          })
        });

        const data = await response.json();

        if (!response.ok || !data.reply) {
          throw new Error(data.error || "Tutor request failed");
        }

        // Display the tutor's reply
        const tutorMessage = document.createElement("p");
        tutorMessage.className = "coach-tutor-assistant-message";
        tutorMessage.textContent = data.reply;
        tutorMessages.appendChild(tutorMessage);

        tutorHistory.push({
          role: "model",
          text: data.reply
        });

      } catch (error) {
        console.error("Revision Quest Tutor error:", error);

        const errorMessage = document.createElement("p");
        errorMessage.className = "coach-tutor-error";
        errorMessage.textContent =
          "I couldn't connect to the tutor right now. Please try again.";

        tutorMessages.appendChild(errorMessage);

      } finally {
        if (tutorSendButton) {
          tutorSendButton.disabled = false;
          tutorSendButton.textContent = "Ask the Tutor";
        }
      }
    });
  }

});
