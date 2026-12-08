// TOPIC MAP - LESSON SELECTION

// Get the learning area
const learningArea = document.getElementById("learningArea");

// Get the lesson title
const lessonTitle = document.getElementById("lessonTitle");

// Get the close button
const closeLessonButton = document.getElementById("closeLesson");
//Remember the current lesson
let currentLesson = null;

let currentTopicId = null;

// PROGRESS TRACKER

const activeCourseId =
  localStorage.getItem("revisionQuestCourse") || "computer-science";
const progressStorageKey =
  activeCourseId === "computer-science"
    ? "revisionQuestProgress"
    : `revisionQuestProgress:${activeCourseId}`;
const progressSummaryStorageKey =
  activeCourseId === "computer-science"
    ? "revisionQuestProgressSummary"
    : `revisionQuestProgressSummary:${activeCourseId}`;
const lessonProgress =
  JSON.parse(localStorage.getItem(progressStorageKey)) || {};

function saveProgress() {
  localStorage.setItem(progressStorageKey, JSON.stringify(lessonProgress));
}

function getLessonProgress(topicId) {
  if (!lessonProgress[topicId]) {
    lessonProgress[topicId] = {
      attempts: 0,
      completed: false,
      latestCode: "",
      latestResults: [],
    };
  }

  const progress = lessonProgress[topicId];

  // Migrate existing coding exercise completion
  if (progress.exerciseCompleted === undefined) {
    progress.exerciseCompleted = Boolean(progress.completed);
  }

  // Add video completion tracking
  if (progress.videoCompleted === undefined) {
    progress.videoCompleted = false;
  }

  // Preserve existing quiz progress
  if (!progress.quiz) {
    progress.quiz = {
      attempts: 0,
      latestScore: null,
      highestScore: 0,
      latestAnswers: {},
      history: [],
      completed: false,
    };
  }

  // Separate quiz completion from overall lesson completion
  if (progress.quizCompleted === undefined) {
    progress.quizCompleted = Boolean(progress.quiz.completed);
  }

  return progress;
}

const markVideoWatchedButton = document.getElementById("markVideoWatched");

const videoFeedback = document.getElementById("videoFeedback");

markVideoWatchedButton.addEventListener("click", function () {
  if (!currentTopicId) return;

  const progress = getLessonProgress(currentTopicId);

  progress.videoCompleted = true;

  saveProgress();
  updateTopicMap();

  videoFeedback.textContent = "✓ Video marked as watched!";
  markVideoWatchedButton.textContent = "Video Completed";
  markVideoWatchedButton.disabled = true;
});

// Open the selected lesson
document.querySelectorAll(".lesson-node").forEach(function (node) {
  node.addEventListener("click", function () {
    if (node.classList.contains("locked")) {
      return;
    }
    const topicId = node.dataset.topicId;
    const lesson = lessonData[topicId];
    currentLesson = lesson;
    currentTopicId = topicId;

    if (!lesson) {
      console.log("Lesson data not found:", topicId);
      return;
    }
    // Retrieve this lesson's saved progress
    const progress = getLessonProgress(topicId);

    // Restore the learner's previous code
    codeEditor.value = progress.latestCode;

    // Clear previous feedback when opening the lesson
    codeFeedback.innerHTML = "";

    learningArea.hidden = false;
    document.querySelector(".topic-map-section").hidden = true;

    lessonTitle.textContent = lesson.title;

    // Display the lesson quiz
    renderQuiz(lesson.quiz);

    // Display the coding exercise only when this lesson includes one.
    const codingActivitySection = document.getElementById(
      "codingActivitySection",
    );
    const exerciseInstructions = document.getElementById(
      "exerciseInstructions",
    );

    if (codingActivitySection) {
      codingActivitySection.hidden = !lesson.exercise;
    }

    if (lesson.exercise) {
      // Build the layout, then insert learner-facing instructions as text.
      // This prevents strings such as <h1> and <form> being rendered as HTML.
      exerciseInstructions.innerHTML = `
        <h4>Your Challenge</h4>
        <p class="exercise-description"></p>
        <ul class="exercise-requirements"></ul>
      `;

      exerciseInstructions.querySelector(".exercise-description").textContent =
        lesson.exercise.instructions;

      const requirementsList = exerciseInstructions.querySelector(
        ".exercise-requirements",
      );

      lesson.exercise.requirements.forEach(function (requirement) {
        const item = document.createElement("li");
        item.textContent = requirement;
        requirementsList.appendChild(item);
      });
    } else {
      exerciseInstructions.innerHTML =
        "<p>This lesson has no coding exercise. Complete the video and quiz to continue.</p>";
    }

    document.getElementById("videoContainer").innerHTML = `
            <iframe
                src="${lesson.video}"
                title="${lesson.title}"
                allowfullscreen
                loading="lazy">
            </iframe>
        `;

    // Restore saved video completion status
    const markVideoWatchedButton = document.getElementById("markVideoWatched");

    const videoFeedback = document.getElementById("videoFeedback");

    markVideoWatchedButton.disabled = progress.videoCompleted;

    markVideoWatchedButton.textContent = progress.videoCompleted
      ? "Video Completed"
      : "Mark as Watched";

    videoFeedback.textContent = progress.videoCompleted
      ? "✓ You have already completed this video."
      : "";

    learningArea.scrollIntoView({ behavior: "smooth" });
  });
});

function showTopicMap() {
  learningArea.hidden = true;

  document.querySelector(".topic-map-section").hidden = false;
}

window.addEventListener("pageshow", showTopicMap);

// Return to the topic map
closeLessonButton.addEventListener("click", function () {
  showTopicMap();

  window.scrollTo({ top: 0, behavior: "smooth" });
});

// LESSON CONTENT
const lessonData = {
  "introduction-to-web-development": {
    title: "Introduction to Web Development",
    video: "https://www.youtube.com/embed/kUMe1FH4CHE",

    quiz: {
      questions: [
        {
          id: "html-q1",
          type: "multipleChoice",
          question: "What is the primary purpose of HTML in web development?",
          options: [
            { id: "a", text: "To style web pages" },
            { id: "b", text: "To structure web content" },
            { id: "c", text: "To add interactivity to web pages" },
            { id: "d", text: "To manage databases" },
          ],
          correctAnswers: ["b"],
          explanation: "HTML is used to structure content on the web.",
        },
        {
          id: "html-q2",
          type: "multipleChoice",
          question:
            "Which of the following is responsible for styling a webpage?",
          options: [
            { id: "a", text: "HTML" },
            { id: "b", text: "JavaScript" },
            { id: "c", text: "CSS" },
            { id: "d", text: "SQL" },
          ],
          correctAnswers: ["c"],
          explanation: "CSS is used to style web pages.",
        },
        {
          id: "html-q3",
          type: "trueFalse",
          question:
            "A web browser is an application used to access and display websites.",
          options: [
            { id: "false", text: "False" },
            { id: "true", text: "True" },
          ],
          correctAnswers: ["true"],
          explanation:
            "A web browser is an application used to access and display websites.",
        },
        {
          id: "html-q4",
          type: "selectAll",
          question:
            "Which of these are commonly used technologies in frontend web development?",
          options: [
            { id: "a", text: "HTML" },
            { id: "b", text: "CSS" },
            { id: "c", text: "JavaScript" },
            { id: "d", text: "Figma" },
          ],
          correctAnswers: ["a", "b", "c"],
          explanation:
            "HTML, CSS, and JavaScript are commonly used technologies in frontend web development. Figma is a design tool, not a frontend technology.",
        },
        {
          id: "html-q5",
          type: "multipleChoice",
          question: "What does JavaScript primarily add to a webpage?",
          options: [
            { id: "a", text: "Structure" },
            { id: "b", text: "Styling" },
            { id: "c", text: "Interactivity" },
            { id: "d", text: "Database management" },
          ],
          correctAnswers: ["c"],
          explanation: "JavaScript primarily adds interactivity to a webpage.",
        },
      ],
    },
  },

  "html-document-structure": {
    title: "HTML Document Structure",
    video: "https://www.youtube.com/embed/kUMe1FH4CHE?start=1213",

    exercise: {
      type: "html",
      instructions: "Create a simple HTML page containing:",

      requirements: [
        'A heading that says "Welcome to My Website".',
        'A paragraph that says "I am learning web development".',
        "A link to https://www.google.com.",
      ],

      validation: {
        checks: [
          {
            id: "heading",
            type: "elementText",
            selector: "h1",
            expected: "Welcome to My Website",
            message: "Include the correct heading.",
          },
          {
            id: "paragraph",
            type: "elementText",
            selector: "p",
            expected: "I am learning web development",
            message: "Include the correct paragraph.",
          },
          {
            id: "google-link",
            type: "linkHref",
            selector: "a",
            expected: "https://www.google.com",
            message: "Add a link to Google.",
          },
        ],
      },
    },

    quiz: {
      questions: [
        {
          id: "html-q1",
          type: "multipleChoice",
          question:
            "What declaration tells the browser that the document uses HTML5?",
          options: [
            { id: "a", text: "<!DOCTYPE html>" },
            { id: "b", text: "<html5>" },
            { id: "c", text: "<head>" },
            { id: "d", text: "<!HTML>" },
          ],
          correctAnswers: ["a"],
          explanation:
            "The <!DOCTYPE html> declaration tells the browser to interpret the document using HTML5.",
        },
        {
          id: "html-q2",
          type: "trueFalse",
          question:
            "The <head> element contains the main visible content of a webpage.",
          options: [
            { id: "true", text: "True" },
            { id: "false", text: "False" },
          ],
          correctAnswers: ["false"],
          explanation:
            "The <body> contains the main visible content. The <head> contains metadata and other document information.",
        },
        {
          id: "html-q3",
          type: "multipleChoice",
          question:
            "Which element contains the visible content of an HTML webpage?",
          options: [
            { id: "a", text: "<head>" },
            { id: "b", text: "<body>" },
            { id: "c", text: "<title>" },
            { id: "d", text: "<meta>" },
          ],
          correctAnswers: ["b"],
          explanation:
            "The <body> element contains the content displayed on the webpage.",
        },
        {
          id: "html-q4",
          type: "selectAll",
          question:
            "Which of these are standard elements in a basic HTML document structure?",
          options: [
            { id: "a", text: "<html>" },
            { id: "b", text: "<head>" },
            { id: "c", text: "<body>" },
            { id: "d", text: "<footer>" },
          ],
          correctAnswers: ["a", "b", "c"],
          explanation:
            "The html, head and body elements form the basic document structure. A footer is an optional semantic element used within page content.",
        },
        {
          id: "html-q5",
          type: "multipleChoice",
          question:
            "Where should the webpage title, which appears in the browser tab, be placed?",
          options: [
            { id: "a", text: "Inside <body>" },
            { id: "b", text: "Inside <head>, using <title>" },
            { id: "c", text: "Inside <footer>" },
            { id: "d", text: "Inside <html>, outside <head>" },
          ],
          correctAnswers: ["b"],
          explanation:
            "The <title> element belongs inside the <head> element and defines the browser tab title.",
        },
      ],
    },
  },

  "headings-paragraphs-links": {
    title: "Headings, Paragraphs and Links",
    video: "https://www.youtube.com/embed/kUMe1FH4CHE?start=1742",

    exercise: {
      type: "html",
      instructions:
        "Create a simple webpage introducing your learning journey using HTML headings, paragraphs and hyperlinks.",

      requirements: [
        "Create an <h1> heading that says My Learning Journey.",
        "Create an <h2> heading that says Why I Am Learning HTML.",
        'Add a paragraph with this text: "I am learning HTML to build responsive and accessible websites."',
        'Create another paragraph with this text: "My goal is to become a proficient web developer."',
        'Add a hyperlink to MDN Web Docs. "https://developer.mozilla.org/"',
        "Make the hyperlink open in a new browser tab",
      ],

      validation: {
        checks: [
          {
            id: "h1",
            type: "elementText",
            selector: "h1",
            expected: "My Learning Journey",
            message: "Include the correct <h1> heading.",
          },
          {
            id: "h2",
            type: "elementText",
            selector: "h2",
            expected: "Why I Am Learning HTML",
            message: "Include the correct <h2> heading.",
          },
          {
            id: "p-nth-1",
            type: "elementText",
            selector: "p:nth-of-type(1)",
            expected:
              "I am learning HTML to build responsive and accessible websites.",
            message:
              "Include a paragraph explaining why you are learning web development.",
          },
          {
            id: "p-nth-2",
            type: "elementText",
            selector: "p:nth-of-type(2)",
            expected: "My goal is to become a proficient web developer.",
            message: "Include a paragraph describing what you hope to achieve.",
          },
          {
            id: "mdn-link",
            type: "linkHref",
            selector: 'a[href="https://developer.mozilla.org/"]',
            expected: "https://developer.mozilla.org/",
            message: "Add a hyperlink to MDN Web Docs.",
          },
          {
            id: "mdn-link-target",
            type: "attributeValue",
            selector: 'a[href="https://developer.mozilla.org/"]',
            expected: "_blank",
            attribute: "target",
            message: "Make the hyperlink open in a new browser tab.",
          },
        ],
      },
    },

    quiz: {
      questions: [
        {
          id: "html-q1",
          type: "multipleChoice",
          question: "Which HTML element represents the highest-level heading?",
          options: [
            { id: "a", text: "<h1>" },
            { id: "b", text: "<h2>" },
            { id: "c", text: "<h3>" },
            { id: "d", text: "<h4>" },
          ],
          correctAnswers: ["a"],
          explanation:
            "The <h1> element represents the highest-level heading in an HTML document.",
        },
        {
          id: "html-q2",
          type: "multipleChoice",
          question: "Which attribute specifies the destination of a hyperlink?",
          options: [
            { id: "a", text: "src" },
            { id: "b", text: "href" },
            { id: "c", text: "link" },
            { id: "d", text: "target" },
          ],
          correctAnswers: ["b"],
          explanation:
            "The href attribute specifies the URL of the page the link goes to.",
        },
        {
          id: "html-q3",
          type: "multipleChoice",
          question: "Which HTML element is used to create a paragraph?",
          options: [
            { id: "a", text: "<div>" },
            { id: "b", text: "<span>" },
            { id: "c", text: "<p>" },
            { id: "d", text: "<br>" },
          ],
          correctAnswers: ["c"],
          explanation: "The <p> element is used to create a paragraph in HTML.",
        },
        {
          id: "html-q4",
          type: "selectAll",
          question: "Which of these are HTML heading elements?",
          options: [
            { id: "a", text: "<h1>" },
            { id: "b", text: "<h2>" },
            { id: "c", text: "<h3>" },
            { id: "d", text: "<strong>" },
          ],
          correctAnswers: ["a", "b", "c"],
          explanation:
            "The <h1>, <h2>, and <h3> elements are all heading elements in HTML. The <strong> element is used for emphasizing text, not for headings.",
        },
        {
          id: "html-q5",
          type: "trueFalse",
          question: "HTML provides six heading levels, from <h1> to <h6>.",
          options: [
            { id: "true", text: "True" },
            { id: "false", text: "False" },
          ],
          correctAnswers: ["true"],
          explanation:
            "HTML provides six heading levels, from <h1> (the highest) to <h6> (the lowest).",
        },
      ],
    },
  },

  "images-lists-tables": {
    title: "Images, Lists and Tables",
    video: "https://www.youtube.com/embed/kUMe1FH4CHE?start=2985",

    exercise: {
      type: "html",
      instructions: "Build a webpage displaying an image, lists and a table.",

      requirements: [
        "Add a heading called My Favourite Things.",
        "Insert an image of a mountain landscape.",
        'Give the image descriptive alternative text using the alt attribute "mountain landscape".',
        "Create an unordered list containing at least three favourite foods.",
        "Create an ordered list containing at least three activities you enjoy.",
        "Create a table with three columns:",
        "- Subject",
        "- Difficulty",
        "- Favourite Topic",
        "Use a <thead> for the column headings and a <tbody> for the table data.",
        "Add at least two data rows inside the <tbody>.",
      ],

      validation: {
        checks: [
          {
            id: "heading",
            type: "elementText",
            selector: "h1",
            expected: "My Favourite Things",
            message: "Include the correct heading.",
          },
          {
            id: "image",
            type: "elementExists",
            selector: "img",
            message: "Include an image of a mountain landscape.",
          },
          {
            id: "image-alt",
            type: "attributeValue",
            selector: "img",
            attribute: "alt",
            expected: "mountain landscape",
            message: "Provide descriptive alternative text for the image.",
          },
          {
            id: "unordered-list",
            type: "elementExists",
            selector: "ul",
            message: "Include an unordered list of favourite foods.",
          },
          {
            id: "ordered-list",
            type: "elementExists",
            selector: "ol",
            message: "Include an ordered list of activities you enjoy.",
          },
          {
            id: "table",
            type: "elementExists",
            selector: "table",
            message: "Include a table with the required columns.",
          },
          {
            id: "subject-header",
            type: "elementText",
            selector: "table thead th:nth-child(1)",
            expected: "Subject",
            message: "Add Subject as the first table heading.",
          },
          {
            id: "difficulty-header",
            type: "elementText",
            selector: "table thead th:nth-child(2)",
            expected: "Difficulty",
            message: "Add Difficulty as the second table heading.",
          },
          {
            id: "favourite-topic-header",
            type: "elementText",
            selector: "table thead th:nth-child(3)",
            expected: "Favourite Topic",
            message: "Add Favourite Topic as the third table heading.",
          },
          {
            id: "table-rows",
            type: "elementExists",
            selector: "table tbody tr:nth-child(2)",
            message: "Add at least two rows of information to the table.",
          },
        ],
      },
    },

    quiz: {
      questions: [
        {
          id: "html-q1",
          type: "multipleChoice",
          question: "Which HTML element is used to display an image?",
          options: [
            { id: "a", text: "<img>" },
            { id: "b", text: "<image>" },
            { id: "c", text: "<picture>" },
            { id: "d", text: "<src>" },
          ],
          correctAnswers: ["a"],
          explanation:
            "The <img> element is used to embed images in an HTML document.",
        },
        {
          id: "html-q2",
          type: "multipleChoice",
          question:
            "What is the main purpose of the alt attribute on an image?",
          options: [
            { id: "a", text: "To change its width" },
            { id: "b", text: "To provide alternative text." },
            { id: "c", text: "To create a hyperlink." },
            { id: "d", text: "To add a border." },
          ],
          correctAnswers: ["b"],
          explanation:
            "The alt attribute provides alternative text for an image if it cannot be displayed.",
        },
        {
          id: "html-q3",
          type: "multipleChoice",
          question: "Which HTML element is used to create an unordered list?",
          options: [
            { id: "a", text: "<div>" },
            { id: "b", text: "<ol>" },
            { id: "c", text: "<li>" },
            { id: "d", text: "<ul>" },
          ],
          correctAnswers: ["d"],
          explanation:
            "The <ul> element is used to create an unordered list in HTML.",
        },
        {
          id: "html-q4",
          type: "selectAll",
          question: "Which elements can be used to structure an HTML table?",
          options: [
            { id: "a", text: "<table>" },
            { id: "b", text: "<tr>" },
            { id: "c", text: "<td>" },
            { id: "d", text: "<th>" },
          ],
          correctAnswers: ["a", "b", "c", "d"],
          explanation:
            "The <table> element defines the table, <tr> defines a table row, <td> defines a table cell, and <th> defines a table header cell.",
        },
        {
          id: "html-q5",
          type: "trueFalse",
          question:
            "Every image must have descriptive, non-empty alternative text, even when it is purely decorative.",
          options: [
            { id: "true", text: "True" },
            { id: "false", text: "False" },
          ],
          correctAnswers: ["false"],
          explanation:
            "Even purely decorative images should have alternative text, though it can be empty if the image does not convey any meaningful information.",
        },
      ],
    },
  },

  "forms-semantic-html": {
    title: "Forms and Semantic HTML",
    video: "https://www.youtube.com/embed/kUMe1FH4CHE?start=7258",

    exercise: {
      type: "html",
      instructions:
        "Build a simple contact page using HTML forms and semantic HTML elements.",

      requirements: [
        "Create a <header> containing the page heading Contact Me.",
        "Create a <main> element containing the main page content.",
        'Add a paragraph containing this exact text: "Feel free to reach out to me with any questions or feedback!"',
        "Create a form containing:",
        '- Full name input with name="fullName" and id="fullName".',
        '- Email input with type="email", name="email" and id="email".',
        '- Subject input with name="subject" and id="subject".',
        '- Message textarea with name="message" and id="message".',
        "Add a label explicitly associated with each form control using matching for and id attributes.",
        "Make the full name and email fields required.",
        'Add a submit control using either <button type="submit"> or <input type="submit">.',
        'Create a <footer> containing this copyright notice: "© 2026 Your Name. All rights reserved."',
      ],

      validation: {
        checks: [
          {
            id: "header",
            type: "elementText",
            selector: "header h1",
            expected: "Contact Me",
            message: "Include the correct heading in the header.",
          },
          {
            id: "main",
            type: "elementExists",
            selector: "main",
            message: "Include a <main> element for the main content.",
          },
          {
            id: "paragraph",
            type: "elementText",
            selector: "main p",
            expected:
              "Feel free to reach out to me with any questions or feedback!",
            message: "Include a paragraph inviting visitors to contact you.",
          },
          {
            id: "form",
            type: "elementExists",
            selector: "form",
            message: "Include a form for visitors to contact you.",
          },
          {
            id: "name-input",
            type: "elementExists",
            selector: 'input[name="fullName"][id="fullName"]',
            message: "Include a full name input field.",
          },
          {
            id: "email-input",
            type: "elementExists",
            selector: 'input[name="email"][id="email"]',
            message: "Include an email input field.",
          },
          {
            id: "subject-input",
            type: "elementExists",
            selector: 'input[name="subject"][id="subject"]',
            message: "Include a subject input field.",
          },
          {
            id: "message-textarea",
            type: "elementExists",
            selector: 'textarea[name="message"][id="message"]',
            message: "Include a message textarea.",
          },
          {
            id: "full-name-label",
            type: "elementExists",
            selector: 'label[for="fullName"]',
            message: "Add a label associated with the full name field.",
          },
          {
            id: "email-label",
            type: "elementExists",
            selector: 'label[for="email"]',
            message: "Add a label associated with the email field.",
          },
          {
            id: "subject-label",
            type: "elementExists",
            selector: 'label[for="subject"]',
            message: "Add a label associated with the subject field.",
          },
          {
            id: "message-label",
            type: "elementExists",
            selector: 'label[for="message"]',
            message: "Add a label associated with the message field.",
          },
          {
            id: "full-name-required",
            type: "elementExists",
            selector: 'input[name="fullName"][id="fullName"][required]',
            message: "Make the full name field required.",
          },
          {
            id: "email-required",
            type: "elementExists",
            selector: 'input[name="email"][id="email"][required]',
            message: "Make the email field required.",
          },
          {
            id: "email-type",
            type: "elementExists",
            selector: 'input[name="email"][id="email"][type="email"]',
            message: "Use the email input type for the email field.",
          },
          {
            id: "submit-button",
            type: "elementExists",
            selector: 'button[type="submit"], input[type="submit"]',
            message: "Include a submit button.",
          },
          {
            id: "footer",
            type: "elementText",
            selector: "footer",
            expected: "© 2026 Your Name. All rights reserved.",
            message: "Include the required copyright notice in the footer.",
          },
        ],
      },
    },

    quiz: {
      questions: [
        {
          id: "html-q1",
          type: "multipleChoice",
          question:
            "Which HTML element creates a form for collecting user input?",
          options: [
            { id: "a", text: "<button>" },
            { id: "b", text: "<input>" },
            { id: "c", text: "<textarea>" },
            { id: "d", text: "<form>" },
          ],
          correctAnswers: ["d"],
          explanation:
            "The <form> element is used to create a form for collecting user input.",
        },
        {
          id: "html-q2",
          type: "trueFalse",
          question:
            "A label's for attribute should match the id of its associated form control.",
          options: [
            { id: "true", text: "True" },
            { id: "false", text: "False" },
          ],
          correctAnswers: ["true"],
          explanation:
            "A label's for attribute should match the id of its associated form control.",
        },
        {
          id: "html-q3",
          type: "selectAll",
          question: "Which of these are semantic HTML elements?",
          options: [
            { id: "a", text: "<header>" },
            { id: "b", text: "<div>" },
            { id: "c", text: "<main>" },
            { id: "d", text: "<footer>" },
          ],
          correctAnswers: ["a", "c", "d"],
          explanation:
            "Semantic HTML elements provide meaning to the structure of a webpage.",
        },
        {
          id: "html-q4",
          type: "multipleChoice",
          question:
            "Which input type is designed for entering email addresses?",
          options: [
            { id: "a", text: "text" },
            { id: "b", text: "email" },
            { id: "c", text: "password" },
            { id: "d", text: "number" },
          ],
          correctAnswers: ["b"],
          explanation:
            "The email input type is specifically designed for entering email addresses.",
        },
        {
          id: "html-q5",
          type: "multipleChoice",
          question:
            "How is a label explicitly associated with an input element?",
          options: [
            { id: "a", text: "By placing the label inside the input element" },
            {
              id: "b",
              text: "By using the for attribute on the label that matches the id of the input",
            },
            { id: "c", text: "By using the name attribute on the input" },
            { id: "d", text: "By placing the input inside the label element" },
          ],
          correctAnswers: ["b"],
          explanation:
            "A label is explicitly associated with an input element by using the for attribute on the label that matches the id of the input.",
        },
      ],
    },
  },
};
// Additional lessons: Weeks 2–4
function buildQuiz(items) {
  return {
    questions: items.map(function (item, index) {
      return {
        id: `lesson-q${index + 1}`,
        type: item[3] || "multipleChoice",
        question: item[0],
        options: item[1].map(function (text, optionIndex) {
          return { id: String.fromCharCode(97 + optionIndex), text: text };
        }),
        correctAnswers: item[2].map(function (answer) {
          return String.fromCharCode(97 + answer);
        }),
        explanation: item[4],
      };
    }),
  };
}

function buildExercise(instructions, requirements, checks) {
  return {
    type: "html",
    instructions: instructions,
    requirements: requirements,
    validation: { checks: checks },
  };
}

const additionalLessonData = {
  "introduction-to-css": {
    title: "Introduction to CSS",
    video: "https://www.youtube.com/embed/OXGznpKZ_sA",
    exercise: buildExercise(
      "Use CSS to style a simple profile card.",
      [
        "Create a heading that says My Profile.",
        "Add a paragraph that says I am learning CSS.",
        "Include a style element that sets the page background colour to #f5f4f9 and the heading colour to #5944b8.",
      ],
      [
        {
          id: "heading",
          type: "elementText",
          selector: "h1",
          expected: "My Profile",
          message: "Add the My Profile heading.",
        },
        {
          id: "paragraph",
          type: "elementText",
          selector: "p",
          expected: "I am learning CSS.",
          message: "Add the required paragraph.",
        },
        {
          id: "style",
          type: "elementExists",
          selector: "style",
          message: "Add an internal style element.",
        },
        {
          id: "background",
          type: "textIncludes",
          expected: "#f5f4f9",
          message: "Set the page background to #f5f4f9.",
        },
        {
          id: "heading-colour",
          type: "textIncludes",
          expected: "#5944b8",
          message: "Set the heading colour to #5944b8.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "What does CSS stand for?",
        [
          "Creative Style Sheets",
          "Cascading Style Sheets",
          "Computer Style Syntax",
          "Colourful Style Sheets",
        ],
        [1],
        "CSS stands for Cascading Style Sheets.",
      ],
      [
        "What is the main purpose of CSS?",
        [
          "Structure content",
          "Store data",
          "Style web pages",
          "Run server code",
        ],
        [2],
        "CSS controls the presentation and layout of web pages.",
      ],
      [
        "Which HTML element can contain internal CSS?",
        ["<css>", "<style>", "<script>", "<design>"],
        [1],
        "The style element contains internal CSS.",
      ],
      [
        "Which file extension is used for an external CSS file?",
        [".html", ".js", ".css", ".php"],
        [2],
        "External stylesheets use the .css extension.",
      ],
      [
        "Which HTML element links an external stylesheet?",
        ["<link>", "<style>", "<meta>", "<script>"],
        [0],
        "The link element connects an HTML document to an external stylesheet.",
      ],
    ]),
  },
  "selectors-and-properties": {
    title: "Selectors and Properties",
    video: "https://www.youtube.com/embed/OXGznpKZ_sA?start=900",
    exercise: buildExercise(
      "Practise selecting HTML elements and applying CSS properties.",
      [
        "Create an h1 with the text Selector Practice.",
        "Create a paragraph with the text Selectors target elements.",
        "Add CSS that selects h1 by element name and gives it a violet colour.",
        "Add a class named highlight to the paragraph and style that class with a light violet background.",
      ],
      [
        {
          id: "heading",
          type: "elementText",
          selector: "h1",
          expected: "Selector Practice",
          message: "Add the required heading.",
        },
        {
          id: "paragraph",
          type: "elementText",
          selector: "p.highlight",
          expected: "Selectors target elements.",
          message: "Add the paragraph with the highlight class.",
        },
        {
          id: "style",
          type: "elementExists",
          selector: "style",
          message: "Add CSS inside a style element.",
        },
        {
          id: "element-selector",
          type: "textIncludes",
          expected: "h1",
          message: "Include an h1 selector.",
        },
        {
          id: "class-selector",
          type: "textIncludes",
          expected: ".highlight",
          message: "Include the .highlight class selector.",
        },
        {
          id: "colour",
          type: "textIncludes",
          expected: "color",
          message: "Use the CSS color property.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which selector targets every paragraph element?",
        [".p", "#p", "p", "*p"],
        [2],
        "The p selector targets all paragraph elements.",
      ],
      [
        "Which symbol begins a class selector?",
        ["#", ".", "@", "&"],
        [1],
        "A period begins a class selector.",
      ],
      [
        "Which symbol begins an ID selector?",
        [".", "*", "#", ":"],
        [2],
        "A hash symbol begins an ID selector.",
      ],
      [
        "In color: red, what is color?",
        ["A selector", "A property", "A value", "An element"],
        [1],
        "Color is the CSS property and red is its value.",
      ],
      [
        "Which selector has the highest specificity among these?",
        ["p", ".note", "#intro", "*"],
        [2],
        "An ID selector generally has higher specificity than a class or element selector.",
      ],
    ]),
  },
  "colours-typography-backgrounds": {
    title: "Colours, Typography and Backgrounds",
    video: "https://www.youtube.com/embed/OXGznpKZ_sA?start=1800",
    exercise: buildExercise(
      "Style a short announcement using colour, typography and a background.",
      [
        "Add an h1 that says Welcome to Revision Quest.",
        "Add a paragraph that says Learn something new every day.",
        "Use CSS to set a text colour, font-family, font-size and background-color.",
      ],
      [
        {
          id: "heading",
          type: "elementText",
          selector: "h1",
          expected: "Welcome to Revision Quest",
          message: "Add the correct heading.",
        },
        {
          id: "paragraph",
          type: "elementText",
          selector: "p",
          expected: "Learn something new every day.",
          message: "Add the correct paragraph.",
        },
        {
          id: "style",
          type: "elementExists",
          selector: "style",
          message: "Add a style element.",
        },
        {
          id: "font",
          type: "textIncludes",
          expected: "font-family",
          message: "Set a font family.",
        },
        {
          id: "size",
          type: "textIncludes",
          expected: "font-size",
          message: "Set a font size.",
        },
        {
          id: "background",
          type: "textIncludes",
          expected: "background-color",
          message: "Set a background colour.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which CSS property changes text colour?",
        ["font-style", "color", "background", "text-size"],
        [1],
        "The color property changes text colour.",
      ],
      [
        "Which property changes the typeface?",
        ["font-family", "font-weight", "text-align", "font-size"],
        [0],
        "font-family selects the typeface.",
      ],
      [
        "Which property changes the size of text?",
        ["text-style", "font-size", "font-family", "line-height"],
        [1],
        "font-size controls text size.",
      ],
      [
        "Which property sets an element's background colour?",
        ["color", "background-color", "border-color", "opacity"],
        [1],
        "background-color sets the background colour.",
      ],
      [
        "Which value makes text bold?",
        [
          "font-weight: bold",
          "font-size: bold",
          "text-align: bold",
          "color: bold",
        ],
        [0],
        "font-weight: bold makes text bold.",
      ],
    ]),
  },
  "the-css-box-model": {
    title: "The CSS Box Model",
    video: "https://www.youtube.com/embed/OXGznpKZ_sA?start=2700",
    exercise: buildExercise(
      "Create a content box and style its spacing and border.",
      [
        "Create a div with the class card.",
        "Place the text Box Model Card inside it.",
        "Use CSS to add padding, margin and a border to .card.",
      ],
      [
        {
          id: "card",
          type: "elementText",
          selector: ".card",
          expected: "Box Model Card",
          message: "Create the card element with the correct text.",
        },
        {
          id: "style",
          type: "elementExists",
          selector: "style",
          message: "Add a style element.",
        },
        {
          id: "padding",
          type: "textIncludes",
          expected: "padding",
          message: "Add padding to the card.",
        },
        {
          id: "margin",
          type: "textIncludes",
          expected: "margin",
          message: "Add margin to the card.",
        },
        {
          id: "border",
          type: "textIncludes",
          expected: "border",
          message: "Add a border to the card.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which four areas make up the CSS box model?",
        [
          "Content, padding, border, margin",
          "Text, image, link, margin",
          "Width, height, colour, font",
          "Header, body, footer, nav",
        ],
        [0],
        "The box model consists of content, padding, border and margin.",
      ],
      [
        "What is the space between content and border?",
        ["Margin", "Padding", "Outline", "Gap"],
        [1],
        "Padding is the space between content and its border.",
      ],
      [
        "What is the space outside an element's border?",
        ["Padding", "Content", "Margin", "Width"],
        [2],
        "Margin creates space outside the border.",
      ],
      [
        "Which CSS property controls the border thickness and style?",
        ["border", "spacing", "outline-width only", "box-size"],
        [0],
        "The border shorthand can set border width, style and colour.",
      ],
      [
        "By default, does width include padding and border?",
        ["Yes", "No"],
        [1],
        "With the default content-box model, width excludes padding and border.",
      ],
    ]),
  },
  "flexbox-grid-responsive-design": {
    title: "Flexbox, Grid and Responsive Design",
    video: "https://www.youtube.com/embed/OXGznpKZ_sA?start=3600",
    exercise: buildExercise(
      "Create a responsive row of cards using CSS layout tools.",
      [
        "Create a container with the class cards.",
        "Add three child elements with the class card.",
        "Use CSS display: flex or display: grid on .cards.",
        "Add a media query so the cards can stack on narrow screens.",
      ],
      [
        {
          id: "container",
          type: "elementExists",
          selector: ".cards",
          message: "Create the cards container.",
        },
        {
          id: "cards",
          type: "elementExists",
          selector: ".cards .card:nth-child(3)",
          message: "Add at least three cards.",
        },
        {
          id: "style",
          type: "elementExists",
          selector: "style",
          message: "Add CSS in a style element.",
        },
        {
          id: "layout",
          type: "textIncludes",
          expected: "display:",
          message: "Use a CSS display layout rule.",
        },
        {
          id: "media",
          type: "textIncludes",
          expected: "@media",
          message: "Include a responsive media query.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which Flexbox property aligns items along the main axis?",
        ["align-items", "justify-content", "flex-wrap", "flex-direction"],
        [1],
        "justify-content aligns flex items along the main axis.",
      ],
      [
        "Which property aligns flex items along the cross axis?",
        ["align-items", "justify-content", "gap", "order"],
        [0],
        "align-items controls alignment along the cross axis.",
      ],
      [
        "Which CSS layout system is designed for rows and columns?",
        ["Float", "Grid", "Position", "Inline"],
        [1],
        "CSS Grid is a two-dimensional layout system.",
      ],
      [
        "What does a media query help create?",
        [
          "Database connections",
          "Responsive styles",
          "HTML elements",
          "JavaScript functions",
        ],
        [1],
        "Media queries apply styles based on device or viewport conditions.",
      ],
      [
        "Which viewport is commonly targeted by a max-width media query?",
        [
          "A narrow screen",
          "Only printers",
          "A database",
          "A browser tab title",
        ],
        [0],
        "A max-width query can apply styles at or below a chosen viewport width.",
      ],
    ]),
  },
  "variables-and-data-types": {
    title: "Variables and Data Types",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg",
    exercise: buildExercise(
      "Write a short JavaScript example inside a script element.",
      [
        "Declare a const variable named learnerName with the value Alex.",
        "Declare a let variable named points with the value 10.",
        "Create a variable named isLearning with a boolean value true.",
        "Display learnerName in the console.",
      ],
      [
        {
          id: "script",
          type: "elementExists",
          selector: "script",
          message: "Add a script element.",
        },
        {
          id: "const",
          type: "textIncludes",
          expected: "const learnerName",
          message: "Declare learnerName using const.",
        },
        {
          id: "let",
          type: "textIncludes",
          expected: "let points",
          message: "Declare points using let.",
        },
        {
          id: "boolean",
          type: "textIncludes",
          expected: "true",
          message: "Include the boolean value true.",
        },
        {
          id: "console",
          type: "textIncludes",
          expected: "console.log",
          message: "Display a value using console.log.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which keyword declares a variable that cannot be reassigned?",
        ["var", "let", "const", "static"],
        [2],
        "const declares a binding that cannot be reassigned.",
      ],
      [
        "Which keyword is suitable when a variable's value will change?",
        ["const", "let", "fixed", "final"],
        [1],
        "let declares a variable that can be reassigned.",
      ],
      [
        "Which of these is a Boolean value?",
        ["'true'", "true", "1", "yes"],
        [1],
        "true without quotation marks is a Boolean value.",
      ],
      [
        "What is the type of 42?",
        ["String", "Boolean", "Number", "Object"],
        [2],
        "42 is a number.",
      ],
      [
        "Which value represents an intentional absence of a value?",
        ["null", "false", "0", "''"],
        [0],
        "null represents an intentional absence of a value.",
      ],
    ]),
  },
  "operators-and-expressions": {
    title: "Operators and Expressions",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg?start=1800",
    exercise: buildExercise(
      "Create a JavaScript calculation and display its result.",
      [
        "Declare two variables firstNumber and secondNumber with values 12 and 4.",
        "Create a sum variable using the + operator.",
        "Create a remainder variable using the % operator.",
        "Display both results using console.log.",
      ],
      [
        {
          id: "script",
          type: "elementExists",
          selector: "script",
          message: "Add a script element.",
        },
        {
          id: "first",
          type: "textIncludes",
          expected: "firstNumber",
          message: "Declare firstNumber.",
        },
        {
          id: "second",
          type: "textIncludes",
          expected: "secondNumber",
          message: "Declare secondNumber.",
        },
        {
          id: "plus",
          type: "textIncludes",
          expected: "+",
          message: "Use the addition operator.",
        },
        {
          id: "remainder",
          type: "textIncludes",
          expected: "%",
          message: "Use the remainder operator.",
        },
        {
          id: "log",
          type: "textIncludes",
          expected: "console.log",
          message: "Display the results in the console.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which operator is used for addition?",
        ["-", "+", "*", "%"],
        [1],
        "The + operator performs addition.",
      ],
      [
        "What does the % operator return?",
        ["A percentage string", "The remainder", "A power", "A comparison"],
        [1],
        "The remainder operator returns the remainder after division.",
      ],
      [
        "Which operator checks strict equality?",
        ["=", "==", "===", "!="],
        [2],
        "=== checks equality without type coercion.",
      ],
      [
        "What is the result of 5 * 3?",
        ["8", "15", "2", "53"],
        [1],
        "Multiplication gives 15.",
      ],
      [
        "Which operator means logical AND?",
        ["||", "!", "&&", "??"],
        [2],
        "&& returns true when both conditions are truthy.",
      ],
    ]),
  },
  "conditionals-and-loops": {
    title: "Conditionals and Loops",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg?start=3000",
    exercise: buildExercise(
      "Use a conditional and a loop in JavaScript.",
      [
        "Declare a variable score with the value 75.",
        "Write an if/else statement that checks whether score is at least 50.",
        "Write a for loop that counts from 1 to 5.",
      ],
      [
        {
          id: "script",
          type: "elementExists",
          selector: "script",
          message: "Add a script element.",
        },
        {
          id: "score",
          type: "textIncludes",
          expected: "score",
          message: "Declare a score variable.",
        },
        {
          id: "if",
          type: "textIncludes",
          expected: "if",
          message: "Include an if statement.",
        },
        {
          id: "else",
          type: "textIncludes",
          expected: "else",
          message: "Include an else branch.",
        },
        {
          id: "for",
          type: "textIncludes",
          expected: "for",
          message: "Include a for loop.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which statement runs code only when a condition is true?",
        ["if", "for", "switch only", "return"],
        [0],
        "An if statement runs its block when its condition is true.",
      ],
      [
        "Which keyword provides an alternative branch?",
        ["then", "else", "next", "otherwise"],
        [1],
        "else provides an alternative when the if condition is false.",
      ],
      [
        "Which loop is commonly used when the number of iterations is known?",
        ["for", "if", "try", "const"],
        [0],
        "A for loop is commonly used for a known iteration count.",
      ],
      [
        "What does a while loop do?",
        [
          "Runs while its condition is true",
          "Runs exactly once",
          "Declares a variable",
          "Styles an element",
        ],
        [0],
        "A while loop repeats as long as its condition remains true.",
      ],
      [
        "What can happen if a loop condition never becomes false?",
        [
          "The loop may run forever",
          "The page becomes HTML",
          "The variable becomes CSS",
          "The loop automatically stops",
        ],
        [0],
        "A loop with a condition that never becomes false can run indefinitely.",
      ],
    ]),
  },
  functions: {
    title: "Functions",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg?start=4200",
    exercise: buildExercise(
      "Create and call a reusable JavaScript function.",
      [
        "Create a function named greetLearner.",
        "Give it a parameter named name.",
        "Return a greeting that includes the name.",
        "Call the function with the name Alex and display the result.",
      ],
      [
        {
          id: "script",
          type: "elementExists",
          selector: "script",
          message: "Add a script element.",
        },
        {
          id: "function",
          type: "textIncludes",
          expected: "function greetLearner",
          message: "Declare the greetLearner function.",
        },
        {
          id: "parameter",
          type: "textIncludes",
          expected: "name",
          message: "Use a name parameter.",
        },
        {
          id: "return",
          type: "textIncludes",
          expected: "return",
          message: "Return a greeting from the function.",
        },
        {
          id: "call",
          type: "textIncludes",
          expected: "greetLearner(",
          message: "Call the function.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "What is a function?",
        [
          "A reusable block of code",
          "A CSS selector",
          "An HTML attribute",
          "A database",
        ],
        [0],
        "A function is a reusable block of code designed to perform a task.",
      ],
      [
        "What is a parameter?",
        [
          "A value supplied when calling a function",
          "A variable listed in a function definition",
          "A CSS property",
          "A return keyword",
        ],
        [1],
        "A parameter is a named variable in a function definition.",
      ],
      [
        "Which keyword sends a value back from a function?",
        ["break", "return", "continue", "yield"],
        [1],
        "return specifies the value a function gives back.",
      ],
      [
        "How do you execute a function named greet?",
        ["run greet", "greet()", "function greet", "call.greet"],
        [1],
        "A function is called using its name followed by parentheses.",
      ],
      [
        "Can a function accept more than one parameter?",
        ["Yes", "No"],
        [0],
        "Functions can accept multiple parameters separated by commas.",
      ],
    ]),
  },
  "dom-manipulation-and-events": {
    title: "DOM Manipulation and Events",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg?start=5400",
    exercise: buildExercise(
      "Select a page element and respond to a button click.",
      [
        "Create a paragraph with id message and text Ready to learn.",
        "Create a button with id changeMessage.",
        "Use JavaScript document.querySelector to select both elements.",
        "Add a click event listener that changes the paragraph text to You did it!",
      ],
      [
        {
          id: "message",
          type: "elementExists",
          selector: "#message",
          message: "Add the message paragraph.",
        },
        {
          id: "button",
          type: "elementExists",
          selector: "#changeMessage",
          message: "Add the button.",
        },
        {
          id: "script",
          type: "elementExists",
          selector: "script",
          message: "Add a script element.",
        },
        {
          id: "query",
          type: "textIncludes",
          expected: "querySelector",
          message: "Select elements using querySelector.",
        },
        {
          id: "listener",
          type: "textIncludes",
          expected: "addEventListener",
          message: "Add an event listener.",
        },
        {
          id: "click",
          type: "textIncludes",
          expected: "click",
          message: "Listen for a click event.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "What does DOM stand for?",
        [
          "Document Object Model",
          "Data Output Method",
          "Display Order Mode",
          "Document Oriented Markup",
        ],
        [0],
        "DOM stands for Document Object Model.",
      ],
      [
        "Which method selects the first matching CSS selector?",
        ["getAll", "querySelector", "selectFirst", "findElement"],
        [1],
        "querySelector returns the first matching element.",
      ],
      [
        "Which method attaches an event handler?",
        ["addEventListener", "addEvent", "onAction", "listen"],
        [0],
        "addEventListener registers an event handler.",
      ],
      [
        "Which event occurs when a user presses a mouse button on an element?",
        ["change", "submit", "click", "load"],
        [2],
        "The click event fires when an element is clicked.",
      ],
      [
        "Which property changes an element's text content?",
        ["innerStyle", "textContent", "fontText", "valueText"],
        [1],
        "textContent reads or updates an element's text.",
      ],
    ]),
  },
  "connecting-html-css-javascript": {
    title: "Connecting HTML, CSS and JavaScript",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg?start=6500",
    exercise: buildExercise(
      "Connect a webpage to an external stylesheet and JavaScript file.",
      [
        "Create an HTML page with a heading that says My Web Project.",
        "Link an external stylesheet named style.css in the document head.",
        "Link an external JavaScript file named app.js using a script element with defer.",
      ],
      [
        {
          id: "heading",
          type: "elementText",
          selector: "h1",
          expected: "My Web Project",
          message: "Add the project heading.",
        },
        {
          id: "css",
          type: "elementExists",
          selector: 'head link[rel="stylesheet"][href="style.css"]',
          message: "Link style.css in the head.",
        },
        {
          id: "js",
          type: "elementExists",
          selector: 'script[src="app.js"][defer]',
          message: "Link app.js with defer.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which element links an external stylesheet?",
        ["<script>", "<link>", "<style>", "<css>"],
        [1],
        "The link element connects an external stylesheet.",
      ],
      [
        "Which attribute specifies the JavaScript file path?",
        ["href", "alt", "src", "rel"],
        [2],
        "The src attribute specifies the script file path.",
      ],
      [
        "What does defer do on a script element?",
        [
          "Runs the script before parsing",
          "Waits until HTML parsing is complete before executing",
          "Deletes the script",
          "Loads CSS",
        ],
        [1],
        "defer downloads the script while parsing and executes it after parsing completes.",
      ],
      [
        "Which language defines page structure?",
        ["CSS", "JavaScript", "HTML", "SQL"],
        [2],
        "HTML defines the structure and content of a page.",
      ],
      [
        "Which file typically contains page styling?",
        ["style.css", "index.js", "main.html", "data.json"],
        [0],
        "A CSS file contains styling rules.",
      ],
    ]),
  },
  "building-interactive-components": {
    title: "Building Interactive Components",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg?start=7200",
    exercise: buildExercise(
      "Build a simple interactive counter component.",
      [
        "Create a paragraph with id count and initial text 0.",
        "Create a button with id increase.",
        "Use JavaScript to select the paragraph and button.",
        "When the button is clicked, increase the displayed count by one.",
      ],
      [
        {
          id: "count",
          type: "elementExists",
          selector: "#count",
          message: "Add the counter display.",
        },
        {
          id: "button",
          type: "elementExists",
          selector: "#increase",
          message: "Add the increase button.",
        },
        {
          id: "script",
          type: "elementExists",
          selector: "script",
          message: "Add JavaScript in a script element.",
        },
        {
          id: "listener",
          type: "textIncludes",
          expected: "addEventListener",
          message: "Listen for button clicks.",
        },
        {
          id: "text",
          type: "textIncludes",
          expected: "textContent",
          message: "Update the displayed count.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "What makes a component interactive?",
        [
          "It responds to user actions",
          "It has a large heading",
          "It uses only HTML",
          "It is always an image",
        ],
        [0],
        "Interactive components respond to user input or events.",
      ],
      [
        "Which event is suitable for an increment button?",
        ["click", "resize", "load", "scroll"],
        [0],
        "A click event is appropriate for a button action.",
      ],
      [
        "Which method can update displayed text?",
        ["textContent", "queryText", "styleText", "htmlValue"],
        [0],
        "textContent updates the text inside an element.",
      ],
      [
        "Why should an event listener be used?",
        [
          "To respond to events",
          "To create a CSS file",
          "To change HTML syntax",
          "To store images",
        ],
        [0],
        "An event listener runs code in response to a specified event.",
      ],
      [
        "What should a counter do when its increment button is clicked?",
        [
          "Decrease by one",
          "Increase by one",
          "Hide the page",
          "Reload the browser",
        ],
        [1],
        "An increment action increases the counter value.",
      ],
    ]),
  },
  "form-validation": {
    title: "Form Validation",
    video: "https://www.youtube.com/embed/PkZNo7MFNFg?start=8000",
    exercise: buildExercise(
      "Create a small form and add basic JavaScript validation.",
      [
        "Create a form with id signupForm.",
        "Add an email input with id email and type email.",
        "Add a submit button.",
        "Use JavaScript to select the form and prevent the default submit action when the email field is empty.",
      ],
      [
        {
          id: "form",
          type: "elementExists",
          selector: "form#signupForm",
          message: "Create the signup form.",
        },
        {
          id: "email",
          type: "elementExists",
          selector: 'input#email[type="email"]',
          message: "Add an email input.",
        },
        {
          id: "submit",
          type: "elementExists",
          selector: 'button[type="submit"], input[type="submit"]',
          message: "Add a submit button.",
        },
        {
          id: "listener",
          type: "textIncludes",
          expected: "addEventListener",
          message: "Listen for the form submit event.",
        },
        {
          id: "prevent",
          type: "textIncludes",
          expected: "preventDefault",
          message: "Prevent submission when validation fails.",
        },
        {
          id: "empty",
          type: "textIncludes",
          expected: "email",
          message: "Check the email field in your validation logic.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "What is the purpose of form validation?",
        [
          "To check user input",
          "To style buttons",
          "To create images",
          "To connect CSS",
        ],
        [0],
        "Validation checks whether user input meets required rules.",
      ],
      [
        "Which HTML attribute makes a field mandatory?",
        ["required", "validate", "must", "needed"],
        [0],
        "The required attribute makes a form control mandatory.",
      ],
      [
        "Which event fires when a form is submitted?",
        ["click", "submit", "change", "input"],
        [1],
        "The submit event fires when a form is submitted.",
      ],
      [
        "What does preventDefault() do?",
        [
          "Stops the browser's default action",
          "Deletes the form",
          "Clears all fields",
          "Reloads the page",
        ],
        [0],
        "preventDefault stops the default browser action for an event.",
      ],
      [
        "Which input type provides basic email-format validation in HTML?",
        ["text", "email", "url", "search"],
        [1],
        "The email input type provides built-in email-format checks.",
      ],
    ]),
  },
  "git-and-github-basics": {
    title: "Git and GitHub Basics",
    video: "https://www.youtube.com/embed/RGOj5yH7evk",
    exercise: buildExercise(
      "Practise writing the basic Git commands you would use to save and publish a project.",
      [
        "Write git init to initialise a repository.",
        "Write git add . to stage project changes.",
        'Write git commit -m "Initial commit" to create a commit.',
        "Write git push to upload commits to a remote repository.",
      ],
      [
        {
          id: "init",
          type: "textIncludes",
          expected: "git init",
          message: "Include the git init command.",
        },
        {
          id: "add",
          type: "textIncludes",
          expected: "git add .",
          message: "Include the git add command.",
        },
        {
          id: "commit",
          type: "textIncludes",
          expected: "git commit",
          message: "Include a git commit command.",
        },
        {
          id: "push",
          type: "textIncludes",
          expected: "git push",
          message: "Include the git push command.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "What is Git?",
        [
          "A version control system",
          "A text editor",
          "A browser",
          "A CSS framework",
        ],
        [0],
        "Git tracks changes to files over time.",
      ],
      [
        "What is GitHub?",
        [
          "A code hosting and collaboration platform",
          "A programming language",
          "A browser extension",
          "A database language",
        ],
        [0],
        "GitHub hosts Git repositories and supports collaboration.",
      ],
      [
        "Which command initialises a Git repository?",
        ["git start", "git init", "git create", "git new"],
        [1],
        "git init creates a new local Git repository.",
      ],
      [
        "Which command records a snapshot of staged changes?",
        ["git push", "git status", "git commit", "git pull"],
        [2],
        "git commit records staged changes in the repository history.",
      ],
      [
        "Which command sends local commits to a remote repository?",
        ["git add", "git push", "git init", "git diff"],
        [1],
        "git push uploads local commits to a remote repository.",
      ],
    ]),
  },
  "final-responsive-website-project": {
    title: "Final Responsive Website Project",
    video: "https://www.youtube.com/embed/OXGznpKZ_sA?start=4500",
    exercise: buildExercise(
      "Bring together your HTML, CSS and JavaScript skills in a small responsive portfolio page.",
      [
        "Create a semantic page with header, main and footer elements.",
        "Add an h1 that says My Portfolio.",
        "Add a section with at least two project cards.",
        "Include CSS in a style element with a media query.",
        "Include JavaScript in a script element that listens for a button click.",
      ],
      [
        {
          id: "header",
          type: "elementExists",
          selector: "header",
          message: "Add a semantic header.",
        },
        {
          id: "main",
          type: "elementExists",
          selector: "main",
          message: "Add a main element.",
        },
        {
          id: "footer",
          type: "elementExists",
          selector: "footer",
          message: "Add a footer.",
        },
        {
          id: "heading",
          type: "elementText",
          selector: "h1",
          expected: "My Portfolio",
          message: "Add the My Portfolio heading.",
        },
        {
          id: "cards",
          type: "elementExists",
          selector: ".project-card:nth-child(2)",
          message: "Add at least two project cards.",
        },
        {
          id: "style",
          type: "elementExists",
          selector: "style",
          message: "Add CSS in a style element.",
        },
        {
          id: "media",
          type: "textIncludes",
          expected: "@media",
          message: "Add a responsive media query.",
        },
        {
          id: "script",
          type: "elementExists",
          selector: "script",
          message: "Add JavaScript in a script element.",
        },
        {
          id: "event",
          type: "textIncludes",
          expected: "addEventListener",
          message: "Add an interactive event listener.",
        },
      ],
    ),
    quiz: buildQuiz([
      [
        "Which language structures the content of your portfolio?",
        ["HTML", "CSS", "JavaScript", "Git"],
        [0],
        "HTML structures page content.",
      ],
      [
        "Which language styles the portfolio layout?",
        ["HTML", "CSS", "SQL", "Git"],
        [1],
        "CSS controls the visual presentation and layout.",
      ],
      [
        "Which language adds interaction?",
        ["HTML", "CSS", "JavaScript", "Markdown"],
        [2],
        "JavaScript adds behaviour and interactivity.",
      ],
      [
        "What helps a website adapt to different screen sizes?",
        ["Media queries", "HTML comments", "Git commits", "Alt text"],
        [0],
        "Media queries apply styles based on viewport conditions.",
      ],
      [
        "What is a useful final check before publishing a website?",
        [
          "Test links, layout and interactions",
          "Remove all headings",
          "Delete the stylesheet",
          "Ignore mobile screens",
        ],
        [0],
        "Testing links, layout and interactions helps catch issues before publishing.",
      ],
    ]),
  },
};

Object.assign(lessonData, additionalLessonData);

// LESSON PROGRESSION

function initializeFirstLesson() {
  const firstNode = document.querySelector(".lesson-node");

  if (!firstNode) return;

  const topicId = firstNode.dataset.topicId;

  // Preserve the first lesson's original completed status
  if (firstNode.classList.contains("completed") && !lessonProgress[topicId]) {
    const progress = getLessonProgress(topicId);

    // The first lesson was already marked completed in the original map
    progress.videoCompleted = true;

    saveProgress();
  }
}

function isLessonComplete(topicId) {
  const lesson = lessonData[topicId];

  if (!lesson) return false;

  const progress = getLessonProgress(topicId);

  const videoDone = !lesson.video || progress.videoCompleted;

  const exerciseDone = !lesson.exercise || progress.exerciseCompleted;

  const quizDone = !lesson.quiz || progress.quizCompleted;

  return videoDone && exerciseDone && quizDone;
}

function updateTopicMap() {
  const nodes = Array.from(document.querySelectorAll(".lesson-node"));

  let canAccessNext = true;
  let completedCount = 0;

  nodes.forEach(function (node) {
    const topicId = node.dataset.topicId;
    const lessonComplete = canAccessNext && isLessonComplete(topicId);

    const circle = node.querySelector(".lesson-circle");
    const status = node.querySelector(".lesson-info span");

    node.classList.remove("completed", "available", "locked");

    if (lessonComplete) {
      node.classList.add("completed");

      circle.textContent = "✓";
      status.textContent = "Completed";

      completedCount++;
    } else if (canAccessNext) {
      node.classList.add("available");

      circle.textContent = "▶";
      status.textContent = "Ready to start";

      canAccessNext = false;
    } else {
      node.classList.add("locked");

      circle.textContent = "🔒";
      status.textContent = "Locked";
    }

    node.setAttribute(
      "aria-disabled",
      node.classList.contains("locked") ? "true" : "false",
    );

    node.tabIndex = node.classList.contains("locked") ? -1 : 0;

    // Overall completion now means the entire lesson is complete
    if (lessonData[topicId]) {
      getLessonProgress(topicId).completed = lessonComplete;
    }
  });

  // Update course progress
  const percentage = nodes.length
    ? Math.round((completedCount / nodes.length) * 100)
    : 0;

  const progressText = document.querySelector(".course-progress strong");

  const progressFill = document.querySelector(
    ".course-progress .progress-fill",
  );

  if (progressText) {
    progressText.textContent = percentage + "%";
  }

  if (progressFill) {
    progressFill.style.width = percentage + "%";
  }

  localStorage.setItem(
    progressSummaryStorageKey,
    JSON.stringify({
      completedCount,
      totalCount: nodes.length,
      percentage,
    }),
  );

  saveProgress();
}

// QUIZ STATE
let currentQuestionIndex = 0;
let learnerAnswers = {};
let currentQuiz = null;

// QUIZ RENDERER
function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, function (character) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

// QUIZ RENDERER

function renderQuiz(quiz) {
  const quizProgress = document.getElementById("quizProgress");
  const quizQuestions = document.getElementById("quizQuestions");
  const previousButton = document.getElementById("previousQuestion");
  const nextButton = document.getElementById("nextQuestion");

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    quizProgress.innerHTML = "";
    quizQuestions.innerHTML =
      "<p>No quiz is available for this lesson yet.</p>";
    previousButton.hidden = true;
    nextButton.hidden = true;
    return;
  }

  currentQuiz = quiz;
  currentQuestionIndex = 0;
  learnerAnswers = {};

  document.getElementById("quizQuestions").hidden = false;
  document.getElementById("quizNavigation").hidden = false;
  document.getElementById("quizReview").hidden = true;

  displayQuestion();
}

function displayQuestion() {
  const quizProgress = document.getElementById("quizProgress");
  const quizQuestions = document.getElementById("quizQuestions");
  const previousButton = document.getElementById("previousQuestion");
  const nextButton = document.getElementById("nextQuestion");

  const question = currentQuiz.questions[currentQuestionIndex];
  const totalQuestions = currentQuiz.questions.length;

  quizProgress.innerHTML = `
        <p>Question ${currentQuestionIndex + 1} of ${totalQuestions}</p>
        <progress value="${currentQuestionIndex + 1}" max="${totalQuestions}"></progress>
    `;

  const inputType = question.type === "selectAll" ? "checkbox" : "radio";

  quizQuestions.innerHTML = `
        <div class="quiz-question">
            <h4>Question ${currentQuestionIndex + 1}</h4>
            <p>${escapeHTML(question.question)}</p>

            <div class="quiz-options">
                ${question.options
                  .map(function (option) {
                    const isSelected = (
                      learnerAnswers[question.id] || []
                    ).includes(option.id);

                    return `
                        <label>
                            <input
                                type="${inputType}"
                                name="${question.id}"
                                value="${option.id}"
                                ${isSelected ? "checked" : ""}
                            >
                            ${escapeHTML(option.text)}
                        </label>
                    `;
                  })
                  .join("")}
            </div>
        </div>
    `;

  previousButton.hidden = currentQuestionIndex === 0;

  nextButton.textContent =
    currentQuestionIndex === totalQuestions - 1 ? "Review Answers" : "Next";
}

// QUIZ GRADING

function gradeQuiz() {
  const results = currentQuiz.questions.map(function (question) {
    const selected = learnerAnswers[question.id] || [];
    const correct = question.correctAnswers;

    const isCorrect =
      selected.length === correct.length &&
      correct.every(function (answer) {
        return selected.includes(answer);
      });

    return {
      questionId: question.id,
      question: question.question,
      selectedAnswers: selected,
      correctAnswers: correct,
      isCorrect: isCorrect,
      explanation: question.explanation,
      options: question.options,
    };
  });

  const correctCount = results.filter(function (result) {
    return result.isCorrect;
  }).length;

  const score = correctCount;
  const percentage = Math.round(
    (correctCount / currentQuiz.questions.length) * 100,
  );

  // Save quiz progress
  const progress = getLessonProgress(currentTopicId);
  const quizProgress = progress.quiz;

  quizProgress.attempts++;
  quizProgress.latestScore = score;
  quizProgress.highestScore = Math.max(quizProgress.highestScore, score);
  quizProgress.latestAnswers = { ...learnerAnswers };
  quizProgress.completed = true;
  progress.quizCompleted = true;

  // Collect questions the learner answered incorrectly
const incorrectQuestions = results
  .filter(function (result) {
    return !result.isCorrect;
  })
  .map(function (result) {
    const selectedAnswerTexts = result.options
      .filter(function (option) {
        return result.selectedAnswers.includes(option.id);
      })
      .map(function (option) {
        return option.text;
      });

    const correctAnswerTexts = result.options
      .filter(function (option) {
        return result.correctAnswers.includes(option.id);
      })
      .map(function (option) {
        return option.text;
      });

    return {
      questionId: result.questionId,
      question: result.question,
      selectedAnswers: selectedAnswerTexts,
      correctAnswers: correctAnswerTexts,
      explanation: result.explanation,
    };
  });

// Save the latest mistakes
quizProgress.latestMistakes = incorrectQuestions;

// Save the attempt and its mistakes
quizProgress.history.push({
  attempt: quizProgress.attempts,
  score: score,
  percentage: percentage,
  date: new Date().toISOString(),
  incorrectQuestions: incorrectQuestions,
});

  saveProgress();
  updateTopicMap();

  displayQuizResults(results, score, percentage, correctCount);
}

// QUIZ RESULTS

function displayQuizResults(results, score, percentage, correctCount) {
  const quizProgress = document.getElementById("quizProgress");
  const quizQuestions = document.getElementById("quizQuestions");
  const quizNavigation = document.getElementById("quizNavigation");
  const quizReview = document.getElementById("quizReview");

  quizQuestions.hidden = true;
  quizNavigation.hidden = true;
  quizReview.hidden = false;

  quizProgress.innerHTML = "<h3>Quiz Results</h3>";

  quizReview.innerHTML = `
        <div class="quiz-result-summary">
            <h2>${score}/${currentQuiz.questions.length}</h2>
            <h3>${percentage}%</h3>
            <p>${correctCount} correct · ${results.length - correctCount} incorrect</p>
        </div>

        <div class="quiz-corrections">
            ${results
              .map(function (result, index) {
                const selectedTexts = result.options
                  .filter((option) =>
                    result.selectedAnswers.includes(option.id),
                  )
                  .map((option) => escapeHTML(option.text));

                const correctTexts = result.options
                  .filter((option) => result.correctAnswers.includes(option.id))
                  .map((option) => escapeHTML(option.text));

                return `
                    <div class="quiz-review-question">
                        <h4>Question ${index + 1}</h4>
                        <p>${escapeHTML(result.question)}</p>

                        <p>
                            <strong>Your answer:</strong>
                            ${selectedTexts.join(", ")}
                        </p>

                        <p>
                            <strong>Correct answer:</strong>
                            ${correctTexts.join(", ")}
                        </p>

                        <p>
                            <strong>Explanation:</strong>
                            ${escapeHTML(result.explanation)}
                        </p>

                        <p>${result.isCorrect ? "✓ Correct" : "✗ Incorrect"}</p>
                    </div>
                `;
              })
              .join("")}
        </div>

        <button type="button" id="retakeQuiz">
            Retake Quiz
        </button>
    `;

  document.getElementById("retakeQuiz").addEventListener("click", function () {
    learnerAnswers = {};
    currentQuestionIndex = 0;

    quizQuestions.hidden = false;
    quizNavigation.hidden = false;
    quizReview.hidden = true;

    displayQuestion();
  });
}

// QUIZ REVIEW

function displayQuizReview() {
  const quizProgress = document.getElementById("quizProgress");
  const quizQuestions = document.getElementById("quizQuestions");
  const quizNavigation = document.getElementById("quizNavigation");
  const quizReview = document.getElementById("quizReview");

  saveSelectedAnswers();

  quizProgress.innerHTML = "<h3>Review Your Answers</h3>";

  quizQuestions.hidden = true;
  quizNavigation.hidden = true;
  quizReview.hidden = false;

  quizReview.innerHTML =
    currentQuiz.questions
      .map(function (question, index) {
        const selectedAnswers = learnerAnswers[question.id] || [];

        const selectedTexts = question.options
          .filter(function (option) {
            return selectedAnswers.includes(option.id);
          })
          .map(function (option) {
            return escapeHTML(option.text);
          });

        return `
            <div class="quiz-review-question">
                <h4>Question ${index + 1}</h4>
                <p>${escapeHTML(question.question)}</p>
                <p><strong>Your answer:</strong>
                    ${
                      selectedTexts.length > 0
                        ? selectedTexts.join(", ")
                        : "Not answered"
                    }
                </p>
                <button type="button"
                    class="edit-answer"
                    data-question-index="${index}">
                    Edit Answer
                </button>
            </div>
        `;
      })
      .join("") +
    `
        <button type="button" id="submitQuiz">
            Submit Quiz
        </button>
    `;

  document.querySelectorAll(".edit-answer").forEach(function (button) {
    button.addEventListener("click", function () {
      currentQuestionIndex = Number(button.dataset.questionIndex);
      quizReview.hidden = true;
      quizQuestions.hidden = false;
      quizNavigation.hidden = false;
      displayQuestion();
    });
  });

  document.getElementById("submitQuiz").addEventListener("click", function () {
    const unanswered = currentQuiz.questions.some(function (question) {
      return (
        !learnerAnswers[question.id] || learnerAnswers[question.id].length === 0
      );
    });

    if (unanswered) {
      alert("Please answer all questions before submitting.");
      return;
    }

    gradeQuiz();
  });
}

function saveSelectedAnswers() {
  const question = currentQuiz.questions[currentQuestionIndex];

  const selectedOptions = Array.from(
    document.querySelectorAll(`input[name="${question.id}"]:checked`),
  ).map(function (input) {
    return input.value;
  });

  learnerAnswers[question.id] = selectedOptions;
}

const previousQuestionButton = document.getElementById("previousQuestion");

const nextQuestionButton = document.getElementById("nextQuestion");

previousQuestionButton.addEventListener("click", function () {
  saveSelectedAnswers();

  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    displayQuestion();
  }
});

nextQuestionButton.addEventListener("click", function () {
  saveSelectedAnswers();

  if (currentQuestionIndex < currentQuiz.questions.length - 1) {
    currentQuestionIndex++;
    displayQuestion();
  } else {
    displayQuizReview();
  }
});

//VALIDATE EXERCISE

function validateExercise(learnerCode, exercise) {
  const parser = new DOMParser();

  const documentContent = parser.parseFromString(learnerCode, "text/html");

  const results = exercise.validation.checks.map(function (check) {
    let passed = false;

    if (check.type === "elementText") {
      const elements = documentContent.querySelectorAll(check.selector);

      passed = Array.from(elements).some(function (element) {
        return element.textContent.trim() === check.expected;
      });
    }

    if (check.type === "linkHref") {
      const links = documentContent.querySelectorAll(check.selector);

      passed = Array.from(links).some(function (link) {
        try {
          const submittedURL = new URL(
            link.getAttribute("href"),
            document.baseURI,
          );
          const expectedURL = new URL(check.expected);

          return submittedURL.href === expectedURL.href;
        } catch {
          return false;
        }
      });
    }

    if (check.type === "elementExists") {
      passed = documentContent.querySelectorAll(check.selector).length > 0;
    }

    if (check.type === "attributeValue") {
      const elements = documentContent.querySelectorAll(check.selector);

      passed = Array.from(elements).some(function (element) {
        return element.getAttribute(check.attribute) === check.expected;
      });
    }

    if (check.type === "textIncludes") {
      passed = learnerCode.includes(check.expected);
    }

    return {
      id: check.id,
      passed: passed,
      message: check.message,
    };
  });

  return {
    results: results,
    isCorrect: results.every(function (result) {
      return result.passed;
    }),
  };
}

//SUBMIT CODE

// SUBMIT CODE

const codeEditor = document.getElementById("codeEditor");
const submitCodeButton = document.getElementById("submitCode");
const codeFeedback = document.getElementById("codeFeedback");

submitCodeButton.addEventListener("click", function () {
  const learnerCode = codeEditor.value;
  const lesson = currentLesson;

  // Check that a coding exercise exists
  if (!lesson || !lesson.exercise || !currentTopicId) {
    codeFeedback.textContent =
      "No coding exercise is available for this lesson.";
    return;
  }

  // Validate the submitted code
  const validationResult = validateExercise(learnerCode, lesson.exercise);

  // Retrieve this lesson's progress
  const progress = getLessonProgress(currentTopicId);

  // Record the submission
  progress.attempts += 1;
  progress.latestCode = learnerCode;
  progress.latestResults = validationResult.results;

  // Preserve completion once earned
  if (validationResult.isCorrect) {
    progress.exerciseCompleted = true;
  }

  // Save progress
  saveProgress();
  updateTopicMap();

  // Display individual feedback
  codeFeedback.innerHTML = validationResult.results
    .map(function (result) {
      return `
                <p>
                    ${result.passed ? "✓" : "✗"}
                    ${result.message}
                </p>
            `;
    })
    .join("");

  // Display overall result
  if (validationResult.isCorrect) {
    codeFeedback.innerHTML += `
            <p>Excellent! You've completed the coding exercise.</p>
        `;
  } else {
    codeFeedback.innerHTML += `
            <p>Not quite yet. Review the requirements and try again.</p>
        `;
  }
});

// INITIALIZE LESSON PROGRESSION
initializeFirstLesson();
updateTopicMap();
