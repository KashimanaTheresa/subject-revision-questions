(function () {
  "use strict";

  const usernameKey = "revisionQuestUsername";
  const courseKey = "revisionQuestCourse";
  const themeKey = "revisionQuestTheme";
  const courses = {
    "computer-science": {
      label: "Computer Science",
      hasContent: true,
    },
    mathematics: {
      label: "Mathematics",
      hasContent: false,
    },
    "artificial-intelligence": {
      label: "Artificial Intelligence",
      hasContent: false,
    },
    statistics: {
      label: "Statistics",
      hasContent: false,
    },
  };

  function getCourseId() {
    const savedCourse = localStorage.getItem(courseKey);
    return Object.prototype.hasOwnProperty.call(courses, savedCourse)
      ? savedCourse
      : "computer-science";
  }

  function getUsername() {
    return localStorage.getItem(usernameKey) || "Kashimana Nor";
  }

  function applyTheme(theme) {
    const selectedTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = selectedTheme;

    document.querySelectorAll('input[name="theme"]').forEach(function (input) {
      input.checked = input.value === selectedTheme;
    });
  }

  function applyUsername(username) {
    document.querySelectorAll("#profile-name, #welcome-name").forEach(function (element) {
      element.textContent = username;
    });

    const usernameInput = document.getElementById("learner-name");
    if (usernameInput) {
      usernameInput.value = username;
    }
  }

  function applyCourse(courseId) {
    const course = courses[courseId];
    document.body.dataset.courseId = courseId;

    document.querySelectorAll("[data-current-course-label]").forEach(function (element) {
      element.textContent = course.label;
    });

    document.querySelectorAll("[data-course-name]").forEach(function (element) {
      element.textContent = course.label;
    });

    const courseSelect = document.getElementById("course-select");
    if (courseSelect) {
      courseSelect.value = courseId;
    }

    const courseNote = document.getElementById("course-availability-note");
    if (courseNote) {
      courseNote.textContent = course.hasContent
        ? "Topic map and learning activities are available for this course."
        : "Course content is coming soon. Your selection is saved, and your other course progress will stay separate.";
    }

    const unavailableMessage = !course.hasContent;
    document.querySelectorAll("[data-course-unavailable]").forEach(function (element) {
      element.hidden = !unavailableMessage;
    });

    const dashboardContent = document.getElementById(
      "dashboard-course-content",
    );
    if (dashboardContent) {
      dashboardContent.hidden = unavailableMessage;
    }

    const topicHeader = document.querySelector(".topic-map-header");
    const topicMap = document.querySelector(".topic-map-section");
    const learningArea = document.getElementById("learningArea");
    [topicHeader, topicMap, learningArea].forEach(function (element) {
      if (element) {
        element.hidden = unavailableMessage;
      }
    });

    const performanceContent = document.getElementById(
      "performance-container",
    );
    if (performanceContent) {
      performanceContent.hidden = unavailableMessage;
    }

    const challengeContent = document.getElementById("challenges");
    if (challengeContent) {
      challengeContent.hidden = unavailableMessage;
    }
  }

  applyTheme(localStorage.getItem(themeKey));
  applyUsername(getUsername());

  let activeCourseId = getCourseId();
  applyCourse(activeCourseId);

  document.querySelectorAll('input[name="theme"]').forEach(function (input) {
    input.addEventListener("change", function () {
      if (!input.checked) return;
      localStorage.setItem(themeKey, input.value);
      applyTheme(input.value);
    });
  });

  const profileForm = document.getElementById("profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const usernameInput = document.getElementById("learner-name");
      const username = usernameInput.value.trim();
      const feedback = document.getElementById("profile-feedback");

      if (username.length < 2) {
        usernameInput.setCustomValidity("Enter at least 2 characters.");
        usernameInput.reportValidity();
        usernameInput.setCustomValidity("");
        return;
      }

      localStorage.setItem(usernameKey, username);
      applyUsername(username);
      feedback.textContent = "Your username has been saved.";
    });
  }

  const courseSelect = document.getElementById("course-select");
  if (courseSelect) {
    courseSelect.addEventListener("change", function () {
      activeCourseId = courseSelect.value;
      localStorage.setItem(courseKey, activeCourseId);
      applyCourse(activeCourseId);

      const feedback = document.getElementById("course-feedback");
      feedback.textContent =
        "Your current course has been updated. Each course keeps its own progress.";
    });
  }

  const resetButton = document.getElementById("reset-progress");
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      const course = courses[activeCourseId];
      const confirmed = window.confirm(
        `Reset saved progress for ${course.label}? This cannot be undone.`,
      );

      if (!confirmed) return;

      const progressKey =
        activeCourseId === "computer-science"
          ? "revisionQuestProgress"
          : `revisionQuestProgress:${activeCourseId}`;
      localStorage.removeItem(progressKey);

      const feedback = document.getElementById("reset-feedback");
      feedback.textContent = `Progress for ${course.label} has been reset.`;
    });
  }
})();
