// ========================================
// Global State
// ========================================
let currentQuizData = null;
let userAnswers = [];
let quizSubmitted = false;

// ========================================
// DOM Elements
// ========================================
const summaryTab = document.getElementById('summary-tab');
const quizTab = document.getElementById('quiz-tab');
const summaryContent = document.getElementById('summary-content');
const quizContent = document.getElementById('quiz-content');

// Summary elements
const fileInputSummary = document.getElementById('file-input-summary');
const uploadAreaSummary = document.getElementById('upload-area-summary');
const inputTextSummary = document.getElementById('input-text-summary');
const generateSummaryBtn = document.getElementById('generate-summary-btn');
const summaryOutputSection = document.getElementById('summary-output-section');
const summaryResult = document.getElementById('summary-result');
const copySummaryBtn = document.getElementById('copy-summary-btn');

// Quiz elements
const fileInputQuiz = document.getElementById('file-input-quiz');
const uploadAreaQuiz = document.getElementById('upload-area-quiz');
const inputTextQuiz = document.getElementById('input-text-quiz');
const generateQuizBtn = document.getElementById('generate-quiz-btn');
const quizOutputSection = document.getElementById('quiz-output-section');
const quizContainer = document.getElementById('quiz-container');
const submitQuizBtn = document.getElementById('submit-quiz-btn');
const retryQuizBtn = document.getElementById('retry-quiz-btn');
const quizScore = document.getElementById('quiz-score');
const scoreValue = document.getElementById('score-value');

// Loading overlay
const loadingOverlay = document.getElementById('loading-overlay');

// ========================================
// Tab Switching
// ========================================
summaryTab.addEventListener('click', () => switchTab('summary'));
quizTab.addEventListener('click', () => switchTab('quiz'));

function switchTab(tab) {
    if (tab === 'summary') {
        summaryTab.classList.add('active');
        quizTab.classList.remove('active');
        summaryContent.classList.add('active');
        quizContent.classList.remove('active');
    } else {
        quizTab.classList.add('active');
        summaryTab.classList.remove('active');
        quizContent.classList.add('active');
        summaryContent.classList.remove('active');
    }
}

// ========================================
// File Upload Handling
// ========================================
// Summary file upload
fileInputSummary.addEventListener('change', handleFileSummary);
uploadAreaSummary.addEventListener('dragover', handleDragOver);
uploadAreaSummary.addEventListener('drop', (e) => handleDrop(e, 'summary'));

// Quiz file upload
fileInputQuiz.addEventListener('change', handleFileQuiz);
uploadAreaQuiz.addEventListener('dragover', handleDragOver);
uploadAreaQuiz.addEventListener('drop', (e) => handleDrop(e, 'quiz'));

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
}

function handleDrop(e, type) {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        if (type === 'summary') {
            fileInputSummary.files = files;
            handleFileSummary();
        } else {
            fileInputQuiz.files = files;
            handleFileQuiz();
        }
    }
}

async function handleFileSummary() {
    const file = fileInputSummary.files[0];
    if (!file) return;

    await uploadFile(file, 'summary');
}

async function handleFileQuiz() {
    const file = fileInputQuiz.files[0];
    if (!file) return;

    await uploadFile(file, 'quiz');
}

async function uploadFile(file, type) {
    showLoading();

    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to upload file');
        }

        // Set the extracted text in the appropriate textarea
        if (type === 'summary') {
            inputTextSummary.value = data.text;
        } else {
            inputTextQuiz.value = data.text;
        }

        showNotification('File uploaded successfully!', 'success');
    } catch (error) {
        console.error('Upload error:', error);
        showNotification(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// ========================================
// Summary Generation
// ========================================
generateSummaryBtn.addEventListener('click', generateSummary);

async function generateSummary() {
    const text = inputTextSummary.value.trim();

    if (!text) {
        showNotification('Please enter or upload some text first!', 'error');
        return;
    }

    showLoading();

    try {
        const response = await fetch('/api/summarize', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to generate summary');
        }

        // Display the summary
        summaryResult.textContent = data.summary;
        summaryOutputSection.classList.remove('hidden');

        // Scroll to summary (scroll to top of result for better visibility)
        summaryOutputSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    } catch (error) {
        console.error('Summary error:', error);
        showNotification(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Copy summary to clipboard
copySummaryBtn.addEventListener('click', () => {
    const text = summaryResult.textContent;
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Summary copied to clipboard!', 'success');
    }).catch(() => {
        showNotification('Failed to copy summary', 'error');
    });
});

// ========================================
// Quiz Generation
// ========================================
generateQuizBtn.addEventListener('click', generateQuiz);

async function generateQuiz() {
    const text = inputTextQuiz.value.trim();

    if (!text) {
        showNotification('Please enter or upload some text first!', 'error');
        return;
    }

    showLoading();

    try {
        const response = await fetch('/api/generate-quiz', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to generate quiz');
        }

        // Store quiz data
        currentQuizData = data;
        userAnswers = new Array(data.questions.length).fill(null);
        quizSubmitted = false;

        // Display the quiz
        renderQuiz();
        quizOutputSection.classList.remove('hidden');
        submitQuizBtn.classList.remove('hidden');
        retryQuizBtn.classList.add('hidden');
        quizScore.classList.add('hidden');

        // Scroll to quiz (scroll to top for better visibility)
        quizOutputSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    } catch (error) {
        console.error('Quiz error:', error);
        showNotification(error.message, 'error');
    } finally {
        hideLoading();
    }
}

function renderQuiz() {
    quizContainer.innerHTML = '';

    currentQuizData.questions.forEach((question, questionIndex) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'quiz-question';

        const questionHeader = document.createElement('div');
        questionHeader.className = 'question-header';
        questionHeader.textContent = `${questionIndex + 1}. ${question.question}`;
        questionDiv.appendChild(questionHeader);

        const optionsContainer = document.createElement('div');
        optionsContainer.className = 'quiz-options';

        question.options.forEach((option, optionIndex) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'quiz-option';
            optionDiv.textContent = option;
            optionDiv.dataset.questionIndex = questionIndex;
            optionDiv.dataset.optionIndex = optionIndex;

            // Check if this option was selected
            if (userAnswers[questionIndex] === optionIndex) {
                optionDiv.classList.add('selected');
            }

            // Add click handler if quiz not submitted
            if (!quizSubmitted) {
                optionDiv.addEventListener('click', selectOption);
            } else {
                optionDiv.classList.add('disabled');

                // Show correct/incorrect
                if (optionIndex === question.correctAnswer) {
                    optionDiv.classList.add('correct');
                } else if (userAnswers[questionIndex] === optionIndex) {
                    optionDiv.classList.add('incorrect');
                }
            }

            optionsContainer.appendChild(optionDiv);
        });

        questionDiv.appendChild(optionsContainer);
        quizContainer.appendChild(questionDiv);
    });
}

function selectOption(e) {
    const questionIndex = parseInt(e.target.dataset.questionIndex);
    const optionIndex = parseInt(e.target.dataset.optionIndex);

    // Update user answer
    userAnswers[questionIndex] = optionIndex;

    // Update UI
    const questionDiv = e.target.parentElement;
    questionDiv.querySelectorAll('.quiz-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    e.target.classList.add('selected');
}

// Submit quiz
submitQuizBtn.addEventListener('click', submitQuiz);

function submitQuiz() {
    // Check if all questions are answered
    if (userAnswers.includes(null)) {
        showNotification('Please answer all questions before submitting!', 'error');
        return;
    }

    quizSubmitted = true;

    // Calculate score
    let score = 0;
    currentQuizData.questions.forEach((question, index) => {
        if (userAnswers[index] === question.correctAnswer) {
            score++;
        }
    });

    // Display score
    scoreValue.textContent = score;
    quizScore.classList.remove('hidden');

    // Re-render quiz with answers
    renderQuiz();

    // Hide submit button, show retry
    submitQuizBtn.classList.add('hidden');
    retryQuizBtn.classList.remove('hidden');

    // Show feedback
    const percentage = (score / currentQuizData.questions.length) * 100;
    let message = '';
    if (percentage === 100) {
        message = '🎉 Perfect score! Excellent work!';
    } else if (percentage >= 80) {
        message = '👏 Great job! You did very well!';
    } else if (percentage >= 60) {
        message = '👍 Good effort! Keep studying!';
    } else {
        message = '📚 Keep practicing! You can do better!';
    }

    showNotification(message, 'success');
}

// Retry quiz
retryQuizBtn.addEventListener('click', () => {
    quizOutputSection.classList.add('hidden');
    inputTextQuiz.value = '';
    fileInputQuiz.value = '';
});

// ========================================
// Utility Functions
// ========================================
function showLoading() {
    loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    loadingOverlay.classList.add('hidden');
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'};
        color: white;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        font-weight: 600;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
