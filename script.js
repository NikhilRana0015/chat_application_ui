var contacts = [
  {
    id: 1,
    name: "Priya Shrestha",
    initials: "PS",
    color: "#6C5CE7",
    status: "online",
    messages: [
      {
        sender: "them",
        text: "Hey! Did you check the wireframes?",
        time: "9:02 AM",
      },
      { sender: "me", text: "Just opened them now.", time: "9:04 AM" },
      {
        sender: "them",
        text: "No rush, whenever you get time.",
        time: "9:04 AM",
      },
    ],
  },
  {
    id: 2,
    name: "Rohan Gurung",
    initials: "RG",
    color: "#00B894",
    status: "online",
    messages: [
      { sender: "them", text: "The build passed on staging.", time: "8:12 AM" },
      {
        sender: "me",
        text: "Nice, pushing to production tonight.",
        time: "8:20 AM",
      },
    ],
  },
  {
    id: 3,
    name: "Anjali Rai",
    initials: "AR",
    color: "#E17055",
    status: "away",
    messages: [
      {
        sender: "them",
        text: "Sent the invoice, please confirm.",
        time: "Yesterday",
      },
      { sender: "me", text: "Confirmed, thank you!", time: "Yesterday" },
    ],
  },
  {
    id: 4,
    name: "Design Team",
    initials: "DT",
    color: "#0984E3",
    status: "offline",
    messages: [
      {
        sender: "them",
        text: "New icon set is in the shared folder.",
        time: "Yesterday",
      },
      {
        sender: "them",
        text: "Let us know if anything looks off.",
        time: "Yesterday",
      },
    ],
  },
];

var currentContactId = 1;

var contactListBox = document.getElementById("contactList");
var messagesBox = document.getElementById("messages");
var chatAvatar = document.getElementById("chatAvatar");
var chatName = document.getElementById("chatName");
var chatStatus = document.getElementById("chatStatus");
var messageInput = document.getElementById("messageInput");
var sendBtn = document.getElementById("sendBtn");
var searchInput = document.getElementById("searchInput");
var menuBtn = document.getElementById("menuBtn");
var overlay = document.getElementById("overlay");
var sidebar = document.getElementById("sidebar");

function findContactById(id) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      return contacts[i];
    }
  }
  return null;
}

function drawContactList(searchText) {
  if (!searchText) {
    searchText = "";
  }

  contactListBox.innerHTML = "";

  for (var i = 0; i < contacts.length; i++) {
    var contact = contacts[i];

    var nameLowerCase = contact.name.toLowerCase();
    if (nameLowerCase.indexOf(searchText.toLowerCase()) === -1) {
      continue;
    }

    // get the last message so we can show a preview
    var lastMessage = contact.messages[contact.messages.length - 1];
    var previewText = "";
    if (lastMessage) {
      previewText = lastMessage.text;
      if (lastMessage.sender === "me") {
        previewText = "You: " + previewText;
      }
    }

    var row = document.createElement("div");
    row.className = "contact";
    if (contact.id === currentContactId) {
      row.className += " active";
    }

    row.innerHTML =
      '<div class="avatar" style="background:' +
      contact.color +
      '">' +
      contact.initials +
      '<span class="status-dot" style="background:' +
      getStatusColor(contact.status) +
      '"></span>' +
      "</div>" +
      '<div class="contact-info">' +
      '<div class="contact-top-row">' +
      '<span class="contact-name">' +
      contact.name +
      "</span>" +
      "</div>" +
      '<div class="contact-preview">' +
      previewText +
      "</div>" +
      "</div>";

    row.setAttribute("data-id", contact.id);
    row.addEventListener("click", onContactClick);

    contactListBox.appendChild(row);
  }
}

function onContactClick(event) {
  var clickedId = Number(event.currentTarget.getAttribute("data-id"));
  currentContactId = clickedId;
  drawContactList(searchInput.value);
  drawChat();
  closeSidebarOnMobile();
}

function getStatusColor(status) {
  if (status === "online") return "#2ECC71";
  if (status === "away") return "#F1C40F";
  return "#B2BEC3"; // offline
}

function drawChat() {
  var contact = findContactById(currentContactId);
  if (!contact) return;

  chatAvatar.style.background = contact.color;
  chatAvatar.textContent = contact.initials;
  chatName.textContent = contact.name;

  if (contact.status === "online") {
    chatStatus.textContent = "Online now";
    chatStatus.className = "chat-status";
  } else if (contact.status === "away") {
    chatStatus.textContent = "Away";
    chatStatus.className = "chat-status offline";
  } else {
    chatStatus.textContent = "Offline";
    chatStatus.className = "chat-status offline";
  }

  messagesBox.innerHTML = '<div class="date-label">Today</div>';

  for (var i = 0; i < contact.messages.length; i++) {
    addMessageToScreen(contact, contact.messages[i]);
  }

  scrollMessagesToBottom();
}

function addMessageToScreen(contact, message) {
  var row = document.createElement("div");

  if (message.sender === "me") {
    row.className = "message-row sent";
    row.innerHTML =
      '<div class="bubble-group">' +
      '<div class="bubble">' +
      message.text +
      "</div>" +
      '<div class="message-time">' +
      message.time +
      "</div>" +
      "</div>";
  } else {
    row.className = "message-row received";
    row.innerHTML =
      '<div class="avatar" style="background:' +
      contact.color +
      '">' +
      contact.initials +
      "</div>" +
      '<div class="bubble-group">' +
      '<div class="bubble">' +
      message.text +
      "</div>" +
      '<div class="message-time">' +
      message.time +
      "</div>" +
      "</div>";
  }

  messagesBox.appendChild(row);
}

function scrollMessagesToBottom() {
  messagesBox.scrollTop = messagesBox.scrollHeight;
}

function sendMessage() {
  var text = messageInput.value.trim();

  if (text === "") {
    return;
  }

  var contact = findContactById(currentContactId);
  if (!contact) return;

  var newMessage = {
    sender: "me",
    text: text,
    time: getCurrentTime(),
  };

  contact.messages.push(newMessage);
  addMessageToScreen(contact, newMessage);
  scrollMessagesToBottom();

  messageInput.value = "";

  drawContactList(searchInput.value);

  setTimeout(function () {
    showTypingIndicator(contact);
  }, 500);

  setTimeout(function () {
    hideTypingIndicator();
    var reply = {
      sender: "them",
      text: getRandomReply(),
      time: getCurrentTime(),
    };
    contact.messages.push(reply);
    addMessageToScreen(contact, reply);
    scrollMessagesToBottom();
    drawContactList(searchInput.value);
  }, 1800);
}

var possibleReplies = [
  "Got it, thanks!",
  "Sounds good to me.",
  "Let me check and get back to you.",
  "Perfect, appreciate it.",
  "That works, talk soon.",
];

function getRandomReply() {
  var randomIndex = Math.floor(Math.random() * possibleReplies.length);
  return possibleReplies[randomIndex];
}

function getCurrentTime() {
  var now = new Date();
  var hours = now.getHours() % 12;
  if (hours === 0) hours = 12;
  var minutes = now.getMinutes();
  if (minutes < 10) minutes = "0" + minutes;
  var period = now.getHours() >= 12 ? "PM" : "AM";
  return hours + ":" + minutes + " " + period;
}

function showTypingIndicator(contact) {
  var row = document.createElement("div");
  row.className = "typing-row";
  row.id = "typingIndicator";
  row.innerHTML =
    '<div class="avatar" style="background:' +
    contact.color +
    '">' +
    contact.initials +
    "</div>" +
    '<div class="typing-bubble"><span></span><span></span><span></span></div>';
  messagesBox.appendChild(row);
  scrollMessagesToBottom();
}

function hideTypingIndicator() {
  var row = document.getElementById("typingIndicator");
  if (row) {
    row.remove();
  }
}

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    sendMessage();
  }
});

searchInput.addEventListener("input", function () {
  drawContactList(searchInput.value);
});

menuBtn.addEventListener("click", function () {
  sidebar.classList.add("show");
  overlay.classList.add("show");
});

overlay.addEventListener("click", closeSidebarOnMobile);

function closeSidebarOnMobile() {
  sidebar.classList.remove("show");
  overlay.classList.remove("show");
}

drawContactList();
drawChat();
