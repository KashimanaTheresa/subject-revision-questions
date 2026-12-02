document.addEventListener("DOMContentLoaded", () => {
  const dailyButton = document.querySelector(".start-challenge-btn");
  const dailyCard = document.querySelector(".daily-challenge");
  const categoryCards = document.querySelectorAll(".category-card");

  if (!dailyButton || !dailyCard) {
    console.error("Challenge elements could not be found.");
    return;
  }

  // FRESH CHALLENGE QUESTIONS
  const challengeQuestions = {
    daily: [
      {
        question: "What number comes next: 3, 6, 12, 24, ___?",
        options: ["30", "36", "48", "42"],
        answer: 2,
        explanation: "Each number is multiplied by 2.",
      },
      {
        question: "A farmer has 17 goats. All but 9 run away. How many remain?",
        options: ["8", "9", "17", "26"],
        answer: 1,
        explanation: "'All but 9' means 9 goats remain.",
      },
      {
        question: "Which word does not belong?",
        options: ["Triangle", "Square", "Circle", "Rectangle"],
        answer: 2,
        explanation: "A circle has no straight sides or corners.",
      },
      {
        question: "If today is Wednesday, what day will it be in 10 days?",
        options: ["Friday", "Saturday", "Sunday", "Monday"],
        answer: 1,
        explanation:
          "Seven days later is Wednesday; three more days is Saturday.",
      },
      {
        question:
          "You overtake the person in second place. What position are you now in?",
        options: ["First", "Second", "Third", "Last"],
        answer: 1,
        explanation: "You take the position of the person you overtook.",
      },
    ],

    // QUICK QUIZ — 5 QUESTIONS
    quickQuiz: [
      {
        question: "Which of these is used to structure a webpage?",
        options: ["HTML", "CSS", "Git", "SQL"],
        answer: "HTML",
      },
      {
        question: "What does RAM stand for?",
        options: [
          "Read Access Memory",
          "Random Access Memory",
          "Rapid Application Module",
          "Run Active Memory",
        ],
        answer: "Random Access Memory",
      },
      {
        question: "Which of these is a version control system?",
        options: ["Figma", "Git", "Chrome", "MySQL"],
        answer: "Git",
      },
      {
        question: "Which language is commonly used to style webpages?",
        options: ["JavaScript", "Python", "CSS", "PHP"],
        answer: "CSS",
      },
      {
        question: "What does CPU stand for?",
        options: [
          "Central Processing Unit",
          "Computer Power Utility",
          "Core Program Unit",
          "Central Programming User",
        ],
        answer: "Central Processing Unit",
      },
    ],

    // BRAIN TEASER — 5 QUESTIONS
    brainTeaser: [
      {
        question:
          "A variable stores the number 10. You add 5, then multiply the result by 2. What is the final value?",
        options: ["20", "25", "30", "15"],
        answer: "30",
      },
      {
        question: "Which HTML element is used to create a hyperlink?",
        options: ["<link>", "<a>", "<href>", "<url>"],
        answer: "<a>",
      },
      {
        question:
          "A loop runs 4 times. If it prints 'Hello' once per iteration, how many times is 'Hello' printed?",
        options: ["3", "4", "5", "8"],
        answer: "4",
      },
      {
        question: "Which CSS selector targets an element with the ID 'header'?",
        options: [".header", "#header", "header()", "*header"],
        answer: "#header",
      },
      {
        question: "What is the result of Boolean expression: true && false?",
        options: ["true", "false", "null", "undefined"],
        answer: "false",
      },
    ],

    // TOPIC CHALLENGE — 10 QUESTIONS
    topicChallenge: [
      {
        question: "Which HTML tag represents the largest heading by default?",
        options: ["<h6>", "<heading>", "<h1>", "<head>"],
        answer: "<h1>",
      },
      {
        question: "Which CSS property changes the text colour?",
        options: ["font-style", "text-color", "color", "background"],
        answer: "color",
      },
      {
        question:
          "Which JavaScript keyword declares a block-scoped variable that can be reassigned?",
        options: ["const", "let", "static", "define"],
        answer: "let",
      },
      {
        question: "Which method selects an element using a CSS selector?",
        options: [
          "getElement()",
          "querySelector()",
          "selectCSS()",
          "findElement()",
        ],
        answer: "querySelector()",
      },
      {
        question: "What does CSS Flexbox primarily help with?",
        options: [
          "Database storage",
          "Layout and alignment",
          "Writing server code",
          "Version control",
        ],
        answer: "Layout and alignment",
      },
      {
        question: "Which Git command stages changes for the next commit?",
        options: ["git push", "git add", "git pull", "git log"],
        answer: "git add",
      },
      {
        question:
          "Which data structure stores values as key-value pairs in JavaScript?",
        options: ["String", "Object", "Boolean", "Number"],
        answer: "Object",
      },
      {
        question:
          "Which HTML attribute provides alternative text for an image?",
        options: ["title", "src", "alt", "href"],
        answer: "alt",
      },
      {
        question: "What does `===` check in JavaScript?",
        options: [
          "Assignment only",
          "Strict equality",
          "Addition",
          "A comment",
        ],
        answer: "Strict equality",
      },
      {
        question: "Which Git command creates a new commit?",
        options: ["git commit", "git branch", "git status", "git clone"],
        answer: "git commit",
      },
    ],

    // MASTERY CHALLENGE — 15 QUESTIONS
    mastery: [
      {
        question: "What will `typeof []` return in JavaScript?",
        options: ["array", "object", "list", "undefined"],
        answer: "object",
      },
      {
        question:
          "Which CSS layout system is designed for two-dimensional layouts?",
        options: ["Flexbox", "Grid", "Float", "Inline"],
        answer: "Grid",
      },
      {
        question: "What does the DOM represent?",
        options: [
          "A database query",
          "The webpage as a structured object model",
          "A programming language",
          "A Git repository",
        ],
        answer: "The webpage as a structured object model",
      },
      {
        question:
          "Which JavaScript method converts a JSON string into a JavaScript value?",
        options: [
          "JSON.stringify()",
          "JSON.parse()",
          "JSON.convert()",
          "JSON.read()",
        ],
        answer: "JSON.parse()",
      },
      {
        question: "What is the purpose of an event listener?",
        options: [
          "To respond to an event",
          "To style an element",
          "To store files",
          "To create a database",
        ],
        answer: "To respond to an event",
      },
      {
        question: "What does the `git clone` command do?",
        options: [
          "Deletes a repository",
          "Copies a repository to your computer",
          "Stages a file",
          "Creates a commit",
        ],
        answer: "Copies a repository to your computer",
      },
      {
        question: "Which HTTP method is commonly used to retrieve data?",
        options: ["POST", "DELETE", "GET", "PATCH"],
        answer: "GET",
      },
      {
        question: "What is the result of `Boolean(0)` in JavaScript?",
        options: ["true", "false", "0", "null"],
        answer: "false",
      },
      {
        question: "Which SQL command retrieves records from a table?",
        options: ["SELECT", "UPDATE", "INSERT", "CREATE"],
        answer: "SELECT",
      },
      {
        question: "What does responsive web design aim to do?",
        options: [
          "Make websites work across different screen sizes",
          "Make every website use animations",
          "Prevent users from zooming",
          "Replace HTML with JavaScript",
        ],
        answer: "Make websites work across different screen sizes",
      },
      {
        question:
          "Which JavaScript feature allows a function to pause and resume execution?",
        options: ["for loop", "generator", "switch", "object literal"],
        answer: "generator",
      },
      {
        question: "What does `event.preventDefault()` commonly do?",
        options: [
          "Stops the default browser action",
          "Deletes the event",
          "Refreshes the page",
          "Removes an HTML element",
        ],
        answer: "Stops the default browser action",
      },
      {
        question: "Which Git command shows the working tree status?",
        options: ["git status", "git commit", "git merge", "git init"],
        answer: "git status",
      },
      {
        question: "What is an API commonly used for?",
        options: [
          "Allowing software systems to communicate",
          "Styling HTML elements",
          "Compressing images only",
          "Creating keyboard shortcuts",
        ],
        answer: "Allowing software systems to communicate",
      },
      {
        question: "What does `localStorage` allow a webpage to do?",
        options: [
          "Store data in the browser across sessions",
          "Store data only in RAM temporarily",
          "Connect directly to every database",
          "Automatically publish code to GitHub",
        ],
        answer: "Store data in the browser across sessions",
      },
    ],
  };


// EXPLANATIONS SHOWN AFTER CHALLENGE SUBMISSION
// Keep each explanation in the same order as its question bank.

const challengeExplanations = {
  quickQuiz: [
    "HTML (HyperText Markup Language) provides the structure and content of a webpage. CSS handles presentation, while JavaScript adds behaviour.",
    "RAM means Random Access Memory. It temporarily holds data and instructions that the computer is actively using.",
    "Git is a version control system. It records changes to files so developers can track work and collaborate.",
    "CSS (Cascading Style Sheets) controls how webpages look, including colours, spacing, fonts and layout.",
    "CPU means Central Processing Unit. It executes instructions and performs the main processing work of a computer."
  ],

  brainTeaser: [
    "Apply the operations in order: 10 + 5 = 15, then 15 × 2 = 30.",
    "The <a> (anchor) element creates a hyperlink. Its href attribute contains the link destination.",
    "The loop performs four iterations, and the print statement runs once during each iteration, so it prints four times.",
    "An ID selector begins with #. Therefore, #header targets the element whose id attribute is header.",
    "The && operator means logical AND. The expression is false because both sides must be true for the result to be true."
  ],

  topicChallenge: [
    "HTML heading levels run from <h1> (highest-level heading) to <h6> (lowest-level heading).",
    "The CSS color property sets the colour of an element's text. The background property controls the background instead.",
    "let declares a block-scoped variable whose value can be reassigned. A variable declared with const cannot be reassigned.",
    "document.querySelector() accepts a CSS selector and returns the first matching element, or null if none matches.",
    "Flexbox is a one-dimensional CSS layout system that helps arrange and align items in a row or a column.",
    "git add stages selected changes, preparing them to be included in the next commit.",
    "A JavaScript object stores related data as key-value pairs, with each key identifying a value.",
    "The alt attribute supplies alternative text for an image, which helps when the image cannot be seen and supports assistive technology.",
    "The === operator checks strict equality: the values must be equal without JavaScript converting their types first.",
    "git commit records the staged changes as a new commit in the repository's history."
  ],

  mastery: [
    "In JavaScript, arrays are objects. typeof [] therefore returns the string 'object'; Array.isArray([]) is the specific array check.",
    "CSS Grid is designed for two-dimensional layouts, allowing control over rows and columns together.",
    "The Document Object Model (DOM) represents a webpage as a tree of objects that scripts can read and modify.",
    "JSON.parse() reads a JSON-formatted string and converts it into a JavaScript value. JSON.stringify() does the reverse.",
    "An event listener runs a function when a specified event, such as click or submit, occurs on an element.",
    "git clone creates a local copy of a remote repository, including its tracked files and version history.",
    "GET is the HTTP method commonly used to request or retrieve a resource from a server.",
    "Zero is a falsy value in JavaScript, so Boolean(0) evaluates to false.",
    "SELECT retrieves data from a database table. UPDATE changes existing records, while INSERT adds records.",
    "Responsive web design uses flexible layouts and rules such as media queries so a site can adapt to different screen sizes.",
    "A generator function, declared with function*, can pause at yield and resume later when its iterator is advanced.",
    "event.preventDefault() stops the browser's default action for an event, such as following a link or submitting a form.",
    "git status reports the state of the working tree and staging area, including modified and staged files.",
    "An API defines a way for software components or systems to exchange requests and data.",
    "localStorage stores key-value data in the browser and keeps it after the page is closed, until it is cleared."
  ]
};


  // XP REWARDS
  const xpValues = {
    daily: 30,
    quickQuiz: 20,
    brainTeaser: 25,
    topicChallenge: 30,
    mastery: 50,
  };

  // CHALLENGE STATE
  let activeQuestions = [];
  let activeChallenge = "";
  let currentIndex = 0;
  let answers = [];

  // CREATE THE CHALLENGE PLAY AREA
  const playArea = document.createElement("section");
  playArea.id = "challenge-play-area";
  playArea.className = "challenge-play-area";
  playArea.hidden = true;

  playArea.innerHTML = `
    <div class="challenge-play-top">
      <div>
        <p class="challenge-eyebrow">CHALLENGE IN PROGRESS</p>
        <h2 id="challenge-title"></h2>
      </div>

      <button type="button" id="exit-challenge" class="challenge-exit">
        Exit
      </button>
    </div>

    <div class="challenge-progress-track">
      <div id="challenge-progress-fill"></div>
    </div>

    <p id="question-progress"></p>
    <h3 id="challenge-question"></h3>

    <div id="challenge-options" class="challenge-options"></div>

    <div class="challenge-navigation">
      <button type="button" id="previous-question" class="challenge-nav-btn">
        Previous
      </button>

      <button type="button" id="next-question" class="challenge-nav-btn primary">
        Next
      </button>

      <button type="button" id="submit-challenge" class="challenge-nav-btn primary" hidden>
        Submit
      </button>
    </div>

    <div id="challenge-result" hidden></div>
  `;

  dailyCard.after(playArea);

  // GET ELEMENTS FROM THE PLAY AREA
  const title = playArea.querySelector("#challenge-title");
  const progressText = playArea.querySelector("#question-progress");
  const questionText = playArea.querySelector("#challenge-question");
  const optionsContainer = playArea.querySelector("#challenge-options");
  const progressFill = playArea.querySelector("#challenge-progress-fill");
  const previousBtn = playArea.querySelector("#previous-question");
  const nextBtn = playArea.querySelector("#next-question");
  const submitBtn = playArea.querySelector("#submit-challenge");
  const result = playArea.querySelector("#challenge-result");

  // START A CHALLENGE
  function startChallenge(key, name) {
    const questionBank = challengeQuestions[key];

    if (!Array.isArray(questionBank) || questionBank.length === 0) {
      console.error(`Question bank "${key}" is missing or empty.`);
      return;
    }

    activeChallenge = key;
    activeQuestions = questionBank;
    currentIndex = 0;
    answers = new Array(activeQuestions.length).fill(null);

    title.textContent = name;

    result.hidden = true;
    playArea.hidden = false;

    dailyCard.hidden = true;
    categoryCards.forEach((card) => {
      card.hidden = true;
    });

    // Reset navigation
    previousBtn.hidden = false;
    nextBtn.hidden = false;
    submitBtn.hidden = true;

    renderQuestion();

    playArea.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  // DISPLAY QUESTIONS
  function renderQuestion() {
    const question = activeQuestions[currentIndex];

    progressText.textContent =
      `Question ${currentIndex + 1} of ${activeQuestions.length}`;

    progressFill.style.width =
      `${((currentIndex + 1) / activeQuestions.length) * 100}%`;

    questionText.textContent = question.question;

    optionsContainer.innerHTML = "";

    question.options.forEach((option, optionIndex) => {
      const label = document.createElement("label");
      label.className = "challenge-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "challenge-answer";
      input.value = optionIndex;
      input.checked = answers[currentIndex] === optionIndex;

      const letter = document.createElement("span");
      letter.className = "challenge-option-letter";
      letter.textContent = String.fromCharCode(65 + optionIndex);

      const text = document.createElement("span");
      text.className = "challenge-option-text";
      text.textContent = option;

      label.append(input, letter, text);

      if (input.checked) {
        label.classList.add("selected");
      }

      optionsContainer.appendChild(label);
    });

    previousBtn.disabled = currentIndex === 0;

    const lastQuestion = currentIndex === activeQuestions.length - 1;

    nextBtn.hidden = lastQuestion;
    submitBtn.hidden = !lastQuestion;
  }

  // SAVE SELECTED ANSWERS
  optionsContainer.addEventListener("change", (event) => {
    if (event.target.matches('input[type="radio"]')) {
      answers[currentIndex] = Number(event.target.value);

      optionsContainer
        .querySelectorAll(".challenge-option")
        .forEach((option) => {
          option.classList.remove("selected");
        });

      event.target.closest(".challenge-option").classList.add("selected");
    }
  });

  // PREVIOUS QUESTION
  previousBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  });

  // NEXT QUESTION
  nextBtn.addEventListener("click", () => {
    if (answers[currentIndex] === null) {
      alert("Choose an answer before moving on.");
      return;
    }

    if (currentIndex < activeQuestions.length - 1) {
      currentIndex++;
      renderQuestion();
    }
  });

  // SUBMIT CHALLENGE
 
submitBtn.addEventListener("click", () => {
  if (answers.includes(null)) {
    alert("Please answer every question before submitting.");
    return;
  }

  const score = activeQuestions.reduce((total, question, index) => {
    const correctIndex =
      typeof question.answer === "number"
        ? question.answer
        : question.options.indexOf(question.answer);

    return total + (answers[index] === correctIndex ? 1 : 0);
  }, 0);

  const xp = xpValues[activeChallenge];
  const percentage = Math.round(
    (score / activeQuestions.length) * 100
  );

  // Save challenge progress.
  const saved = JSON.parse(
    localStorage.getItem("revisionQuestChallenges")
  ) || {
    completed: 0,
    totalXP: 0,
    history: []
  };

  saved.completed++;
  saved.totalXP += xp;

  saved.history.push({
    challenge: activeChallenge,
    score,
    total: activeQuestions.length,
    percentage,
    xp,
    date: new Date().toISOString()
  });

  localStorage.setItem(
    "revisionQuestChallenges",
    JSON.stringify(saved)
  );

  // Hide the question navigation.
  questionText.textContent = "Challenge completed!";
  progressText.textContent =
    `You scored ${score} out of ${activeQuestions.length}.`;

  optionsContainer.innerHTML = "";
  previousBtn.hidden = true;
  nextBtn.hidden = true;
  submitBtn.hidden = true;
  progressFill.style.width = "100%";

  // Display the result summary.
  result.hidden = false;

  result.innerHTML = `
    <div class="challenge-result-card">
      <p class="challenge-result-label">YOUR SCORE</p>
      <h2>${percentage}%</h2>
      <p>You earned <strong>+${xp} XP</strong></p>

      <p>
        ${
          score === activeQuestions.length
            ? "Perfect score! You got every question right."
            : "Review your answers below to see what you can learn from this attempt."
        }
      </p>

      <h3 class="challenge-review-title">
        Review your answers
      </h3>

      <div
        id="challenge-answer-review"
        class="challenge-answer-review"
      ></div>

      <button
        type="button"
        id="back-to-challenges"
        class="challenge-nav-btn primary"
      >
        Back to Challenges
      </button>
    </div>
  `;

  // Build the answer review for each question.
  const reviewContainer = result.querySelector(
    "#challenge-answer-review"
  );

  activeQuestions.forEach((question, index) => {
    const correctIndex =
      typeof question.answer === "number"
        ? question.answer
        : question.options.indexOf(question.answer);

    const selectedIndex = answers[index];
    const isCorrect = selectedIndex === correctIndex;

    const selectedAnswer = question.options[selectedIndex];
    const correctAnswer = question.options[correctIndex];

    const explanation =
      question.explanation ||
      challengeExplanations[activeChallenge]?.[index] ||
      "Review the correct answer and the related topic in your lessons.";

    const reviewItem = document.createElement("article");

    reviewItem.className = `challenge-review-item ${
      isCorrect ? "correct" : "incorrect"
    }`;

    const heading = document.createElement("div");
    heading.className = "challenge-review-heading";

    const questionNumber = document.createElement("h4");
    questionNumber.textContent = `Question ${index + 1}`;

    const status = document.createElement("span");
    status.className = "challenge-review-status";
    status.textContent = isCorrect ? "Correct" : "Incorrect";

    heading.append(questionNumber, status);

    const questionCopy = document.createElement("p");
    questionCopy.className = "challenge-review-question";
    questionCopy.textContent = question.question;

    const yourAnswer = document.createElement("p");
    yourAnswer.className = "challenge-review-answer";

    const yourAnswerLabel = document.createElement("strong");
    yourAnswerLabel.textContent = "Your answer: ";

    yourAnswer.append(
      yourAnswerLabel,
      document.createTextNode(selectedAnswer)
    );

    const correctAnswerLine = document.createElement("p");
    correctAnswerLine.className = "challenge-review-answer";

    const correctAnswerLabel = document.createElement("strong");
    correctAnswerLabel.textContent = "Correct answer: ";

    correctAnswerLine.append(
      correctAnswerLabel,
      document.createTextNode(correctAnswer)
    );

    const explanationLine = document.createElement("p");
    explanationLine.className = "challenge-review-explanation";

    const explanationLabel = document.createElement("strong");
    explanationLabel.textContent = "Why? ";

    explanationLine.append(
      explanationLabel,
      document.createTextNode(explanation)
    );

    reviewItem.append(
      heading,
      questionCopy,
      yourAnswer,
      correctAnswerLine,
      explanationLine
    );

    reviewContainer.appendChild(reviewItem);
  });

  result
    .querySelector("#back-to-challenges")
    .addEventListener("click", exitChallenge);
});


  // EXIT CHALLENGE
  function exitChallenge() {
    playArea.hidden = true;

    dailyCard.hidden = false;

    categoryCards.forEach((card) => {
      card.hidden = false;
    });
  }

  playArea
    .querySelector("#exit-challenge")
    .addEventListener("click", exitChallenge);

  // DAILY CHALLENGE BUTTON
  dailyButton.type = "button";

  dailyButton.addEventListener("click", (event) => {
    event.preventDefault();

    startChallenge("daily", "The Quick Thinker");
  });

  // CATEGORY BUTTONS
  // The category order on the page determines the question bank.
  const categoryConfig = [
    { key: "quickQuiz", name: "Quick Quiz" },
    { key: "brainTeaser", name: "Brain Teaser" },
    { key: "topicChallenge", name: "Topic Challenge" },
    { key: "mastery", name: "Mastery Challenge" },
  ];

  const categoryStartButtons = Array.from(categoryCards).map((card) =>
    card.querySelector(".category-btn, button")
  );

  // Fallback if the card wrapper class is different.
  const buttonsToUse = categoryStartButtons.some(Boolean)
    ? categoryStartButtons
    : Array.from(document.querySelectorAll(".category-btn"));

  buttonsToUse.forEach((button, index) => {
    const config = categoryConfig[index];

    if (!button || !config) return;

    button.type = "button";

    button.addEventListener("click", (event) => {
      event.preventDefault();

      startChallenge(config.key, config.name);
    });
  });
});