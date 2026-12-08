
document.addEventListener("DOMContentLoaded", function () {
  // =====================================
  // REVISION QUEST - AI TUTOR
  // =====================================

  const tutorApp = document.querySelector(".tutor-app");
  const tutorForm = document.getElementById("tutor-chat-form");
  const tutorInput = document.getElementById("tutor-chat-input");
  const tutorMessages = document.getElementById("tutor-chat-messages");
  const tutorSendButton = document.getElementById("tutor-send-button");

  const newChatButton = document.getElementById("tutor-new-chat");
  const chatHistoryContainer = document.getElementById("tutor-chat-history");
  const searchChatsInput = document.getElementById("tutor-search-chats");

  const collapseButton = document.getElementById("tutor-toggle-history");
  const openSidebarButton = document.getElementById("tutor-open-sidebar");

  const STORAGE_KEY = "revisionQuestTutorChats";

  let chats = [];
  let activeChatId = null;

  // =====================================
  // LOAD SAVED CHATS
  // =====================================

  try {
    chats = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    chats = [];
  }

  function saveChats() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }

  function getActiveChat() {
    return chats.find(chat => chat.id === activeChatId);
  }

  // =====================================
  // DISPLAY MESSAGES
  // =====================================

  function displayMessage(role, text) {
    const message = document.createElement("div");

    if (role === "user") {
      message.className = "tutor-user-message";
    } else {
      message.className = "tutor-assistant-message";
    }

    message.textContent = text;
    tutorMessages.appendChild(message);

    tutorMessages.scrollTop = tutorMessages.scrollHeight;
  }

  function displayWelcome() {
    tutorMessages.innerHTML = `
      <div class="tutor-welcome">
        <div class="tutor-welcome-icon">✦</div>
        <h2>What are we learning today?</h2>
        <p>
          Ask a question, explore a concept, or get help
          understanding one of your lessons.
        </p>
      </div>
    `;
  }

  function displayChat(chat) {
    tutorMessages.innerHTML = "";

    if (!chat || chat.messages.length === 0) {
      displayWelcome();
      return;
    }

    chat.messages.forEach(message => {
      displayMessage(message.role, message.text);
    });
  }

  // =====================================
  // CHAT HISTORY
  // =====================================

  function renderChatHistory() {
    chatHistoryContainer.innerHTML = "";

    const searchTerm = searchChatsInput
      ? searchChatsInput.value.toLowerCase().trim()
      : "";

    const filteredChats = chats
      .filter(chat => chat.title.toLowerCase().includes(searchTerm))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    if (filteredChats.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "tutor-history-empty";
      emptyMessage.textContent = searchTerm
        ? "No matching conversations."
        : "Your conversations will appear here.";

      chatHistoryContainer.appendChild(emptyMessage);
      return;
    }

    filteredChats.forEach(chat => {
      const chatButton = document.createElement("button");

      chatButton.type = "button";
      chatButton.className = "tutor-history-item";

      if (chat.id === activeChatId) {
        chatButton.classList.add("active");
      }

      chatButton.textContent = chat.title;
      chatButton.title = chat.title;
      chatButton.dataset.chatId = chat.id;

      chatButton.addEventListener("click", function () {
        activeChatId = chat.id;
        displayChat(chat);
        renderChatHistory();

        // Close sidebar on small screens
        tutorApp.classList.remove("sidebar-open");
      });

      chatHistoryContainer.appendChild(chatButton);
    });
  }

  // =====================================
  // CREATE NEW CHAT
  // =====================================

  if (newChatButton) {
    newChatButton.addEventListener("click", function () {
      activeChatId = null;

      displayWelcome();
      renderChatHistory();

      tutorInput.value = "";
      tutorInput.focus();

      tutorApp.classList.remove("sidebar-open");
    });
  }

  // =====================================
  // SEARCH CHAT HISTORY
  // =====================================

  if (searchChatsInput) {
    searchChatsInput.addEventListener("input", renderChatHistory);
  }

  // =====================================
  // COLLAPSE / OPEN SIDEBAR
  // =====================================

  if (collapseButton) {
    collapseButton.addEventListener("click", function () {
      tutorApp.classList.toggle("sidebar-collapsed");
    });
  }

  if (openSidebarButton) {
    openSidebarButton.addEventListener("click", function () {
      tutorApp.classList.toggle("sidebar-open");
    });
  }

  // =====================================
  // SEND MESSAGE TO GEMINI
  // =====================================

  if (tutorForm) {
    tutorForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const question = tutorInput.value.trim();

      if (!question) return;

      let chat = getActiveChat();

      // Create a conversation when the learner sends
      // the first message of a new chat.
      if (!chat) {
        chat = {
          id: Date.now().toString(),
          title: question.length > 35
            ? question.substring(0, 35) + "..."
            : question,
          messages: [],
          updatedAt: Date.now()
        };

        chats.push(chat);
        activeChatId = chat.id;
      }

      // Save and display the learner's message
      chat.messages.push({
        role: "user",
        text: question
      });

      chat.updatedAt = Date.now();

      saveChats();
      renderChatHistory();
      displayMessage("user", question);

      tutorInput.value = "";
      tutorSendButton.disabled = true;
      tutorSendButton.textContent = "...";

      try {
        // Send previous conversation messages as context.
        // The current question is sent separately.
        const previousHistory = chat.messages
          .slice(0, -1)
          .slice(-16);

        const response = await fetch("/api/coach", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            mode: "tutor",
            message: question,
            history: previousHistory,
            progress: {}
          })
        });

        const data = await response.json();

        if (!response.ok || !data.reply) {
          throw new Error(data.error || "Tutor request failed");
        }

        // Save and display Gemini's reply
        chat.messages.push({
          role: "model",
          text: data.reply
        });

        chat.updatedAt = Date.now();

        saveChats();
        renderChatHistory();
        displayMessage("model", data.reply);

      } catch (error) {
        console.error("AI Tutor error:", error);

        const errorMessage = document.createElement("div");
        errorMessage.className = "tutor-error-message";
        errorMessage.textContent =
          "I couldn't connect to the tutor. Please try again.";

        tutorMessages.appendChild(errorMessage);

      } finally {
        tutorSendButton.disabled = false;
        tutorSendButton.textContent = "↑";
        tutorInput.focus();
      }
    });
  }

  // =====================================
  // INITIAL PAGE SETUP
  // =====================================

  if (chats.length > 0) {
    chats.sort((a, b) => b.updatedAt - a.updatedAt);

    activeChatId = chats[0].id;
    displayChat(chats[0]);
  } else {
    displayWelcome();
  }

  renderChatHistory();

  console.log("Revision Quest AI Tutor loaded successfully.");
});
