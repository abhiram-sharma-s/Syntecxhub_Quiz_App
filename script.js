const questions = [
  {
    question: "What is the difference between '==' and '===' in JavaScript?",
    options: [
      "'==' checks value with type coercion; '===' checks both value and type without coercion",
      "'==' checks both value and type; '===' only compares object references",
      "There is no difference between them in modern JavaScript",
      "'===' converts strings to numbers automatically before comparing"
    ],
    correctIndex: 0
  },
  {
    question: "What does event delegation mean in JavaScript DOM handling?",
    options: [
      "Removing all event listeners before rendering new elements",
      "Attaching a single listener to a parent element to handle events from child elements",
      "Delaying event execution until the page finishes loading",
      "Preventing an event from bubbling past the document root"
    ],
    correctIndex: 1
  },
  {
    question: "What is the main difference between 'localStorage' and 'sessionStorage'?",
    options: [
      "'localStorage' stores data only for the current tab; 'sessionStorage' never expires",
      "'sessionStorage' can store objects directly; 'localStorage' only stores numbers",
      "'localStorage' persists until cleared; 'sessionStorage' clears when the browser tab closes",
      "There is a 10 KB limit on 'localStorage' and 100 MB on 'sessionStorage'"
    ],
    correctIndex: 2
  },
  {
    question: "In CSS, what does the box model consist of from inside to out?",
    options: [
      "Margin, Border, Padding, Content",
      "Content, Margin, Padding, Border",
      "Padding, Content, Border, Margin",
      "Content, Padding, Border, Margin"
    ],
    correctIndex: 3
  },
  {
    question: "What is a closure in JavaScript?",
    options: [
      "A function bundled with references to its lexical (outer) scope variables",
      "A method used to close an open network connection",
      "A block statement that prevents variable hoisting",
      "A syntax error caused by unclosed curly braces"
    ],
    correctIndex: 0
  },
  {
    question: "What is the difference between 'null' and 'undefined' in JavaScript?",
    options: [
      "'null' means a variable was declared but not assigned; 'undefined' is an object",
      "'undefined' means a value is not yet assigned; 'null' is an intentional empty/absent value",
      "'null' and 'undefined' always evaluate to strictly equal ('null === undefined')",
      "'undefined' can only be returned by async functions"
    ],
    correctIndex: 1
  }
];

let currentQuestionIndex = 0;
let userAnswers = Array(questions.length).fill(null);

const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const quizScreen = document.getElementById("quiz-screen");
const questionText = document.getElementById("question-text");
const optionsList = document.getElementById("options-list");
const warningText = document.getElementById("warning-text");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const submitBtn = document.getElementById("submit-btn");
const resultScreen = document.getElementById("result-screen");
const scoreText = document.getElementById("score-text");
const scoreMessage = document.getElementById("score-message");
const reviewList = document.getElementById("review-list");
const restartBtn = document.getElementById("restart-btn");

function renderQuestion() {
  const current = questions[currentQuestionIndex];
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const savedSelection = userAnswers[currentQuestionIndex];

  progressText.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
  progressFill.style.width = `${((currentQuestionIndex + 1) / questions.length) * 100}%`;

  questionText.textContent = current.question;
  warningText.textContent = "";
  optionsList.innerHTML = "";

  prevBtn.disabled = isFirstQuestion;
  nextBtn.hidden = isLastQuestion;
  submitBtn.hidden = !isLastQuestion;

  quizScreen.classList.remove("fade-in");
  void quizScreen.offsetWidth;
  quizScreen.classList.add("fade-in");

  current.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-btn";
    button.textContent = option;
    button.setAttribute("role", "radio");

    const isSelected = savedSelection === index;
    if (isSelected) {
      button.classList.add("selected");
    }
    button.setAttribute("aria-checked", String(isSelected));

    button.addEventListener("click", () => selectOption(index));
    optionsList.appendChild(button);
  });
}

function selectOption(index) {
  userAnswers[currentQuestionIndex] = index;
  warningText.textContent = "";

  const optionButtons = optionsList.querySelectorAll(".option-btn");
  optionButtons.forEach((btn, idx) => {
    const isSelected = idx === index;
    btn.classList.toggle("selected", isSelected);
    btn.setAttribute("aria-checked", String(isSelected));
  });
}

function handlePrevious() {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    renderQuestion();
  }
}

function handleNext() {
  if (userAnswers[currentQuestionIndex] === null) {
    warningText.textContent = "Please select an option before moving to the next question.";
    return;
  }

  if (currentQuestionIndex < questions.length - 1) {
    currentQuestionIndex++;
    renderQuestion();
  }
}

function handleSubmit() {
  if (userAnswers[currentQuestionIndex] === null) {
    warningText.textContent = "Please select an option before submitting the test.";
    return;
  }

  showTestDetails();
}

function showTestDetails() {
  let score = 0;
  reviewList.innerHTML = "";

  questions.forEach((q, idx) => {
    const selectedIdx = userAnswers[idx];
    const isCorrect = selectedIdx === q.correctIndex;
    if (isCorrect) {
      score++;
    }

    const card = document.createElement("article");
    card.className = `review-card ${isCorrect ? "is-correct" : "is-wrong"}`;

    const selectedText =
      selectedIdx !== null ? q.options[selectedIdx] : "Not answered";
    const correctText = q.options[q.correctIndex];

    card.innerHTML = `
      <div class="review-header">
        <span>Question ${idx + 1}</span>
        <span class="${isCorrect ? "badge-correct" : "badge-wrong"}">
          ${isCorrect ? "✓ Correct" : "✕ Incorrect"}
        </span>
      </div>
      <p class="review-question">${q.question}</p>
      <p class="review-answer"><strong>Your Answer:</strong> ${selectedText}</p>
      <p class="review-answer"><strong>Correct Answer:</strong> ${correctText}</p>
    `;

    reviewList.appendChild(card);
  });

  progressText.textContent = `Test Completed (${questions.length} of ${questions.length})`;
  progressFill.style.width = "100%";

  quizScreen.hidden = true;
  resultScreen.hidden = false;
  resultScreen.classList.remove("fade-in");
  void resultScreen.offsetWidth;
  resultScreen.classList.add("fade-in");

  scoreText.textContent = `Your Score: ${score} / ${questions.length}`;

  const percentage = (score / questions.length) * 100;
  if (percentage === 100) {
    scoreMessage.textContent = "Outstanding! Every interview concept is spot on.";
  } else if (percentage >= 60) {
    scoreMessage.textContent = "Solid performance! Review the items marked incorrect below.";
  } else {
    scoreMessage.textContent = "Good practice run! Check the answers below and try again.";
  }
}

function restartQuiz() {
  currentQuestionIndex = 0;
  userAnswers = Array(questions.length).fill(null);

  resultScreen.hidden = true;
  quizScreen.hidden = false;
  renderQuestion();
}

prevBtn.addEventListener("click", handlePrevious);
nextBtn.addEventListener("click", handleNext);
submitBtn.addEventListener("click", handleSubmit);
restartBtn.addEventListener("click", restartQuiz);

renderQuestion();