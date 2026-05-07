// StudyBuddy - Student Productivity Application

// Global Variables
let tasks = [];
let goals = [];
let studyProgress = [];
let timetable = {};
let pomodoroTimer = null;
let pomodoroTime = 25 * 60; // 25 minutes in seconds
let isPomodoroRunning = false;
let charts = {};
let currentUser = null;
let notifications = [];
let notificationPermission = false;
let dailyReminderInterval = null;
let deadlineCheckInterval = null;

// Smart Daily Schedule System
let dailySchedule = [];
let scheduleHistory = {};

// Enhanced Authentication Functions
function initializeAuth() {
    // Check if user is already logged in
    const loggedInUser = localStorage.getItem('currentUser');
    if (loggedInUser) {
        currentUser = JSON.parse(loggedInUser);
        showApp();
    } else {
        showLogin();
    }
    
    // Setup signup form validation
    setupSignupValidation();
}

function setupSignupValidation() {
    const signupForm = document.getElementById('signupForm');
    const passwordInput = document.getElementById('signupPassword');
    const confirmPasswordInput = document.getElementById('signupConfirmPassword');
    const usernameInput = document.getElementById('signupUsername');
    const emailInput = document.getElementById('signupEmail');
    
    if (!signupForm) return;
    
    // Real-time validation
    usernameInput.addEventListener('input', validateUsername);
    emailInput.addEventListener('input', validateEmail);
    passwordInput.addEventListener('input', validatePassword);
    confirmPasswordInput.addEventListener('input', validatePasswordConfirm);
    
    // Password toggle
    const passwordToggles = document.querySelectorAll('.password-toggle');
    passwordToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
    
    // Form submission
    signupForm.addEventListener('submit', handleSignup);
}

function validateUsername() {
    const username = document.getElementById('signupUsername');
    const validation = username.parentElement.querySelector('.input-validation');
    const hint = username.parentElement.nextElementSibling;
    
    const value = username.value.trim();
    const isValid = value.length >= 3 && value.length <= 20 && /^[a-zA-Z0-9_]+$/.test(value);
    
    if (isValid) {
        validation.classList.add('show');
        hint.style.color = 'var(--success-color)';
    } else {
        validation.classList.remove('show');
        hint.style.color = 'var(--text-secondary)';
    }
    
    return isValid;
}

function validateEmail() {
    const email = document.getElementById('signupEmail');
    const validation = email.parentElement.querySelector('.input-validation');
    const hint = email.parentElement.nextElementSibling;
    
    const value = email.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    
    if (isValid) {
        validation.classList.add('show');
        hint.style.color = 'var(--success-color)';
    } else {
        validation.classList.remove('show');
        hint.style.color = 'var(--text-secondary)';
    }
    
    return isValid;
}

function validatePassword() {
    const password = document.getElementById('signupPassword');
    const validation = password.parentElement.querySelector('.input-validation');
    const strengthBar = password.parentElement.parentElement.querySelector('.strength-fill');
    const strengthText = password.parentElement.parentElement.querySelector('.strength-text');
    
    const value = password.value;
    let strength = 0;
    let strengthLevel = '';
    
    if (value.length >= 8) strength++;
    if (/[a-z]/.test(value)) strength++;
    if (/[A-Z]/.test(value)) strength++;
    if (/[0-9]/.test(value)) strength++;
    if (/[^a-zA-Z0-9]/.test(value)) strength++;
    
    if (strength <= 2) {
        strengthLevel = 'weak';
        strengthText.textContent = 'Weak';
    } else if (strength <= 3) {
        strengthLevel = 'medium';
        strengthText.textContent = 'Medium';
    } else {
        strengthLevel = 'strong';
        strengthText.textContent = 'Strong';
    }
    
    // Update strength bar
    strengthBar.className = 'strength-fill ' + strengthLevel;
    
    const isValid = value.length >= 8 && strength >= 3;
    if (isValid) {
        validation.classList.add('show');
    } else {
        validation.classList.remove('show');
    }
    
    return isValid;
}

function validatePasswordConfirm() {
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword');
    const validation = confirmPassword.parentElement.querySelector('.input-validation');
    
    const isValid = password === confirmPassword.value && confirmPassword.value.length > 0;
    
    if (isValid) {
        validation.classList.add('show');
    } else {
        validation.classList.remove('show');
    }
    
    return isValid;
}

function handleSignup(e) {
    e.preventDefault();
    
    const errorElement = document.getElementById('signupError');
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    // Validate all fields
    const isUsernameValid = validateUsername();
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    const isPasswordConfirmValid = validatePasswordConfirm();
    
    if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isPasswordConfirmValid) {
        errorElement.textContent = 'Please fix the errors in the form';
        errorElement.style.display = 'block';
        return;
    }
    
    if (!agreeTerms) {
        errorElement.textContent = 'Please agree to the Terms of Service and Privacy Policy';
        errorElement.style.display = 'block';
        return;
    }
    
    // Get form data
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    
    // Check if username already exists
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    if (existingUsers.find(user => user.username === username)) {
        errorElement.textContent = 'Username already exists. Please choose another one.';
        errorElement.style.display = 'block';
        return;
    }
    
    if (existingUsers.find(user => user.email === email)) {
        errorElement.textContent = 'Email already registered. Please use another email.';
        errorElement.style.display = 'block';
        return;
    }
    
    // Create user object
    const newUser = {
        id: Date.now().toString(),
        username: username,
        email: email,
        password: btoa(password), // Simple encoding (not truly secure, but better than plain text)
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
    };
    
    // Save user to LocalStorage
    existingUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(existingUsers));
    
    // Set as current user
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Initialize user data
    initializeUserData(username);
    
    // Show success and redirect
    showNotification('Account Created!', `Welcome to StudyBuddy, ${username}! Your account has been created successfully.`, 'success');
    
    // Show app after a short delay
    setTimeout(() => {
        showApp();
    }, 1500);
}

function initializeUserData(username) {
    const userPrefix = `user_${username}_`;
    
    // Initialize user data if not exists
    if (!localStorage.getItem(userPrefix + 'tasks')) {
        localStorage.setItem(userPrefix + 'tasks', JSON.stringify([]));
    }
    if (!localStorage.getItem(userPrefix + 'goals')) {
        localStorage.setItem(userPrefix + 'goals', JSON.stringify([]));
    }
    if (!localStorage.getItem(userPrefix + 'studyProgress')) {
        localStorage.setItem(userPrefix + 'studyProgress', JSON.stringify([]));
    }
    if (!localStorage.getItem(userPrefix + 'timetable')) {
        localStorage.setItem(userPrefix + 'timetable', JSON.stringify({}));
    }
    if (!localStorage.getItem(userPrefix + 'pomodoroSessions')) {
        localStorage.setItem(userPrefix + 'pomodoroSessions', '0');
    }
    if (!localStorage.getItem(userPrefix + 'totalFocusTime')) {
        localStorage.setItem(userPrefix + 'totalFocusTime', '0');
    }
    if (!localStorage.getItem(userPrefix + 'dailySchedule')) {
        localStorage.setItem(userPrefix + 'dailySchedule', JSON.stringify([]));
    }
    if (!localStorage.getItem(userPrefix + 'scheduleHistory')) {
        localStorage.setItem(userPrefix + 'scheduleHistory', JSON.stringify({}));
    }
    
    console.log('User data initialized for:', username);
    
    // Initialize Smart Daily Schedule System
    initializeScheduleSystem();
}

// Smart Daily Schedule System Functions
function initializeScheduleSystem() {
    loadScheduleData();
    checkAndShiftMissedTasks();
    renderSchedule();
    updateScheduleStats();
}

function loadScheduleData() {
    if (!currentUser) return;
    
    const userPrefix = `user_${currentUser.username}_`;
    const today = new Date().toDateString();
    
    // Load today's schedule
    const savedSchedule = localStorage.getItem(userPrefix + 'dailySchedule');
    if (savedSchedule) {
        const scheduleData = JSON.parse(savedSchedule);
        if (scheduleData.date === today) {
            dailySchedule = scheduleData.tasks || [];
        } else {
            // Date mismatch, need to check for missed tasks
            checkAndShiftMissedTasks();
        }
    }
    
    // Load schedule history
    const savedHistory = localStorage.getItem(userPrefix + 'scheduleHistory');
    if (savedHistory) {
        scheduleHistory = JSON.parse(savedHistory);
    }
}

function checkAndShiftMissedTasks() {
    if (!currentUser) return;
    
    const userPrefix = `user_${currentUser.username}_`;
    const today = new Date().toDateString();
    const savedSchedule = localStorage.getItem(userPrefix + 'dailySchedule');
    
    if (savedSchedule) {
        const scheduleData = JSON.parse(savedSchedule);
        const lastScheduleDate = scheduleData.date;
        
        if (lastScheduleDate !== today) {
            // Check for missed tasks
            const missedTasks = scheduleData.tasks.filter(task => task.status === 'pending');
            
            if (missedTasks.length > 0) {
                // Move missed tasks to today
                const carriedForwardTasks = missedTasks.map(task => ({
                    ...task,
                    id: Date.now().toString() + Math.random(),
                    carriedForward: true,
                    originalDate: lastScheduleDate,
                    status: 'pending'
                }));
                
                // Add to today's schedule
                dailySchedule = [...carriedForwardTasks];
                
                // Show notification
                showNotification(
                    '⏳ Missed Tasks Moved',
                    `You missed ${missedTasks.length} task(s) from ${lastScheduleDate}. They have been moved to today.`,
                    'warning',
                    8000
                );
                
                console.log(`Moved ${missedTasks.length} missed tasks from ${lastScheduleDate} to ${today}`);
            }
            
            // Save old schedule to history
            scheduleHistory[lastScheduleDate] = scheduleData.tasks;
            localStorage.setItem(userPrefix + 'scheduleHistory', JSON.stringify(scheduleHistory));
        }
    }
    
    // Update current schedule date
    saveScheduleData();
}

function saveScheduleData() {
    if (!currentUser) return;
    
    const userPrefix = `user_${currentUser.username}_`;
    const today = new Date().toDateString();
    
    const scheduleData = {
        date: today,
        tasks: dailySchedule
    };
    
    localStorage.setItem(userPrefix + 'dailySchedule', JSON.stringify(scheduleData));
}

function addScheduleItem() {
    const taskInput = document.getElementById('scheduleTask');
    const timeInput = document.getElementById('scheduleTime');
    
    if (!taskInput || !timeInput) return;
    
    const taskName = taskInput.value.trim();
    const taskTime = timeInput.value;
    
    if (taskName === '') {
        showNotification('Error', 'Please enter a task name', 'error');
        return;
    }
    
    const newTask = {
        id: Date.now().toString(),
        name: taskName,
        time: taskTime,
        status: 'pending',
        createdAt: new Date().toISOString(),
        carriedForward: false
    };
    
    dailySchedule.push(newTask);
    saveScheduleData();
    renderSchedule();
    updateScheduleStats();
    
    // Clear form
    taskInput.value = '';
    timeInput.value = '06:00';
    
    showNotification('Task Added', `"${taskName}" has been added to your schedule`, 'success');
}

function toggleScheduleTask(taskId) {
    const task = dailySchedule.find(t => t.id === taskId);
    if (task) {
        task.status = task.status === 'pending' ? 'completed' : 'pending';
        saveScheduleData();
        renderSchedule();
        updateScheduleStats();
        
        if (task.status === 'completed') {
            showNotification('Task Completed', `Great job! "${task.name}" has been completed`, 'success');
        }
    }
}

function deleteScheduleTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        dailySchedule = dailySchedule.filter(t => t.id !== taskId);
        saveScheduleData();
        renderSchedule();
        updateScheduleStats();
        showNotification('Task Deleted', 'Task has been removed from your schedule', 'info');
    }
}

function renderSchedule() {
    const todayList = document.getElementById('todayScheduleList');
    const carriedList = document.getElementById('carriedForwardList');
    const carriedSection = document.getElementById('carriedForwardSection');
    const currentDateElement = document.getElementById('currentScheduleDate');
    
    if (!todayList || !carriedList || !carriedSection || !currentDateElement) return;
    
    // Update current date
    const today = new Date();
    currentDateElement.textContent = today.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Separate regular and carried forward tasks
    const regularTasks = dailySchedule.filter(task => !task.carriedForward);
    const carriedTasks = dailySchedule.filter(task => task.carriedForward);
    
    // Sort tasks by time
    regularTasks.sort((a, b) => a.time.localeCompare(b.time));
    carriedTasks.sort((a, b) => a.time.localeCompare(b.time));
    
    // Render regular tasks
    if (regularTasks.length === 0) {
        todayList.innerHTML = `
            <div class="empty-schedule">
                <i class="fas fa-calendar-day"></i>
                <h4>No tasks scheduled for today</h4>
                <p>Add your first task to get started!</p>
            </div>
        `;
    } else {
        todayList.innerHTML = regularTasks.map(task => createScheduleItemHTML(task)).join('');
    }
    
    // Render carried forward tasks
    if (carriedTasks.length > 0) {
        carriedSection.style.display = 'block';
        carriedList.innerHTML = carriedTasks.map(task => createScheduleItemHTML(task)).join('');
    } else {
        carriedSection.style.display = 'none';
    }
}

function createScheduleItemHTML(task) {
    const isCompleted = task.status === 'completed';
    const isCarried = task.carriedForward;
    
    return `
        <div class="schedule-item ${isCompleted ? 'completed' : ''} ${isCarried ? 'carried-forward' : ''}" data-task-id="${task.id}">
            <div class="schedule-time">${formatTime(task.time)}</div>
            <div class="schedule-content">
                <div class="schedule-task">${task.name}</div>
                <div class="schedule-status">
                    ${isCompleted ? '✅ Completed' : '⏳ Pending'}
                    ${isCarried ? ' • 📌 Carried from previous day' : ''}
                </div>
            </div>
            <div class="schedule-actions">
                <button class="schedule-btn ${isCompleted ? '' : 'complete'}" onclick="toggleScheduleTask('${task.id}')">
                    <i class="fas ${isCompleted ? 'fa-undo' : 'fa-check'}"></i>
                    ${isCompleted ? 'Undo' : 'Complete'}
                </button>
                <button class="schedule-btn delete" onclick="deleteScheduleTask('${task.id}')">
                    <i class="fas fa-trash"></i>
                    Delete
                </button>
            </div>
        </div>
    `;
}

function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
}

function updateScheduleStats() {
    const totalElement = document.getElementById('totalScheduleTasks');
    const completedElement = document.getElementById('completedScheduleTasks');
    const pendingElement = document.getElementById('pendingScheduleTasks');
    
    if (!totalElement || !completedElement || !pendingElement) return;
    
    const total = dailySchedule.length;
    const completed = dailySchedule.filter(task => task.status === 'completed').length;
    const pending = total - completed;
    
    totalElement.textContent = total;
    completedElement.textContent = completed;
    pendingElement.textContent = pending;
}

function showLogin() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('signupPage').style.display = 'none';
    document.getElementById('appContainer').style.display = 'none';
}

function showSignup() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('signupPage').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
}

function showApp() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('signupPage').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';
    
    // Update user info in header
    if (currentUser) {
        document.getElementById('currentUser').textContent = currentUser.username;
    }
    
    // Initialize the main app
    initializeApp();
}

function login(username, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => 
        (u.username === username || u.email === username) && u.password === password
    );
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showApp();
        showNotification('Login successful! Welcome back!', 'success');
        return true;
    } else {
        showError('loginError', 'Invalid username/email or password');
        return false;
    }
}

function signup(username, email, password, confirmPassword) {
    // Validation
    if (!username || !email || !password || !confirmPassword) {
        showError('signupError', 'All fields are required');
        return false;
    }
    
    if (password !== confirmPassword) {
        showError('signupError', 'Passwords do not match');
        return false;
    }
    
    if (password.length < 4) {
        showError('signupError', 'Password must be at least 4 characters');
        return false;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if username or email already exists
    if (users.find(u => u.username === username)) {
        showError('signupError', 'Username already exists');
        return false;
    }
    
    if (users.find(u => u.email === email)) {
        showError('signupError', 'Email already exists');
        return false;
    }
    
    // Create new user
    const newUser = {
        username: username,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto login after signup
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    showApp();
    showNotification('Account created successfully! Welcome to StudyBuddy!', 'success');
    return true;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
    showNotification('Logged out successfully!', 'info');
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.add('show');
    
    // Add shake animation to login card
    const loginCard = document.querySelector('.auth-card-3d');
    if (loginCard) {
        loginCard.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            loginCard.style.animation = '';
        }, 500);
    }
    
    // Hide error after 5 seconds
    setTimeout(() => {
        errorElement.classList.remove('show');
    }, 5000);
}

// Create ripple effect
function createRipple(e, button) {
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Add shake animation
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(shakeStyle);

function hideError(elementId) {
    const errorElement = document.getElementById(elementId);
    errorElement.classList.remove('show');
}

// Motivational Quotes
const quotes = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
    { text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
    { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" }
];

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    initializeAuth();
    initializeParticles();
    setupMouseInteraction();
    initializeNotificationSystem();
});

// StudyFlow AI Daily Notification System
function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support notifications');
        showFallbackNotification('Browser notifications not supported. Using in-app notifications instead.');
        return false;
    }
    
    if (Notification.permission === 'granted') {
        console.log('Notification permission already granted');
        notificationPermission = true;
        return true;
    }
    
    if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Notification permission granted');
                notificationPermission = true;
                showNotification('Notifications Enabled!', 'Browser notifications are now active for StudyFlow AI.', 'success');
            } else {
                console.log('Notification permission denied');
                notificationPermission = false;
                showFallbackNotification('Browser notifications blocked. Using in-app notifications instead.');
            }
        });
        return true; // Request sent
    } else {
        console.log('Notification permission previously denied');
        notificationPermission = false;
        showFallbackNotification('Browser notifications blocked. Using in-app notifications instead.');
        return false;
    }
}

function showFallbackNotification(message) {
    // Create persistent fallback notification banner
    const banner = document.createElement('div');
    banner.className = 'notification-fallback-banner';
    banner.innerHTML = `
        <div class="fallback-content">
            <span class="fallback-icon">🔔</span>
            <span class="fallback-message">${message}</span>
            <button class="fallback-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    document.body.appendChild(banner);
    
    // Auto-remove after 8 seconds
    setTimeout(() => {
        if (banner.parentElement) {
            banner.remove();
        }
    }, 8000);
}

function showDailyNotification() {
    const today = new Date().toDateString();
    const lastNotificationDate = localStorage.getItem('lastNotificationDate');
    
    // Check if notification already shown today
    if (lastNotificationDate === today) {
        console.log('Daily notification already shown today');
        return false;
    }
    
    const notificationMessage = "📚 Time to study! Don't forget your goals today";
    const notificationTitle = "StudyFlow AI - Daily Reminder";
    
    // Show in-app notification
    showNotification(notificationTitle, notificationMessage, 'info', 8000);
    
    // Show browser notification if permission granted
    if (notificationPermission && 'Notification' in window) {
        try {
            const browserNotification = new Notification(notificationTitle, {
                body: notificationMessage,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%236C63FF"/><text x="50" y="50" text-anchor="middle" dy="0.3em" fill="white" font-size="40">📚</text></svg>',
                badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="10" fill="%236C63FF"/></svg>',
                tag: 'daily-study-reminder',
                requireInteraction: true
            });
            
            // Auto-close after 8 seconds
            setTimeout(() => {
                browserNotification.close();
            }, 8000);
            
            console.log('Browser notification sent successfully');
        } catch (error) {
            console.error('Error sending browser notification:', error);
            showFallbackNotification('Daily reminder sent via in-app notification.');
        }
    }
    
    // Store today's date to prevent duplicates
    localStorage.setItem('lastNotificationDate', today);
    console.log('Daily notification sent for:', today);
    return true;
}

function showDailyReportModal() {
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(t => 
        new Date(t.createdAt).toDateString() === today
    );
    
    const completedTasks = todayTasks.filter(t => t.completed);
    const pendingTasks = todayTasks.filter(t => !t.completed);
    
    // Calculate study hours for today
    const todayStudyHours = getTodayStudyHours();
    
    // Calculate productivity percentage
    const productivity = todayTasks.length > 0 ? 
        Math.round((completedTasks.length / todayTasks.length) * 100) : 0;
    
    // Get study streak
    const studyStreak = calculateStudyStreak();
    
    // Create modal HTML
    const modalHTML = `
        <div class="daily-report-modal" id="dailyReportModal">
            <div class="modal-overlay" onclick="closeDailyReportModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>📊 Daily Study Report</h2>
                    <p>${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <button class="modal-close" onclick="closeDailyReportModal()">×</button>
                </div>
                
                <div class="modal-body">
                    <div class="report-grid">
                        <div class="report-card success">
                            <div class="card-icon">✅</div>
                            <div class="card-value">${completedTasks.length}</div>
                            <div class="card-label">Tasks Completed</div>
                        </div>
                        
                        <div class="report-card warning">
                            <div class="card-icon">⏳</div>
                            <div class="card-value">${pendingTasks.length}</div>
                            <div class="card-label">Tasks Pending</div>
                        </div>
                        
                        <div class="report-card info">
                            <div class="card-icon">⏰</div>
                            <div class="card-value">${todayStudyHours}h</div>
                            <div class="card-label">Study Hours</div>
                        </div>
                        
                        <div class="report-card primary">
                            <div class="card-icon">🔥</div>
                            <div class="card-value">${productivity}%</div>
                            <div class="card-label">Productivity</div>
                        </div>
                    </div>
                    
                    <div class="streak-section">
                        <div class="streak-info">
                            <span class="streak-icon">🏆</span>
                            <span class="streak-text">Current Study Streak: <strong>${studyStreak} days</strong></span>
                        </div>
                    </div>
                    
                    <div class="motivation-section">
                        <h3>💪 Motivation</h3>
                        <p class="motivation-text">
                            ${productivity >= 80 ? 'Excellent work today! You\'re on fire! 🎉' :
                              productivity >= 60 ? 'Great progress! Keep up the good work! 💪' :
                              productivity >= 40 ? 'Good effort! Let\'s push a bit more tomorrow! 📈' :
                              'Every step counts! Let\'s make tomorrow even better! 🌟'}
                        </p>
                    </div>
                    
                    ${pendingTasks.length > 0 ? `
                    <div class="pending-tasks-section">
                        <h3>📋 Pending Tasks</h3>
                        <ul class="pending-tasks-list">
                            ${pendingTasks.slice(0, 5).map(task => `
                                <li>${task.text} ${task.priority ? `<span class="priority-badge priority-${task.priority}">${task.priority}</span>` : ''}</li>
                            `).join('')}
                            ${pendingTasks.length > 5 ? `<li>... and ${pendingTasks.length - 5} more</li>` : ''}
                        </ul>
                    </div>
                    ` : ''}
                </div>
                
                <div class="modal-footer">
                    <button class="btn-primary" onclick="closeDailyReportModal()">Got it!</button>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if present
    const existingModal = document.getElementById('dailyReportModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal with animation
    setTimeout(() => {
        document.getElementById('dailyReportModal').classList.add('show');
    }, 100);
    
    console.log('Daily report modal displayed');
}

function closeDailyReportModal() {
    const modal = document.getElementById('dailyReportModal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

function dailyCheckOnLoad() {
    console.log('Performing daily notification check...');
    
    // Request notification permission first
    requestNotificationPermission();
    
    // Get today's date
    const today = new Date().toDateString();
    const lastNotificationDate = localStorage.getItem('lastNotificationDate');
    
    // Check if it's a new day
    if (lastNotificationDate !== today) {
        console.log('New day detected, showing daily notification and report');
        
        // Show daily notification
        showDailyNotification();
        
        // Show daily report modal after a short delay
        setTimeout(() => {
            showDailyReportModal();
        }, 1000);
        
        // Update last notification date
        localStorage.setItem('lastNotificationDate', today);
    } else {
        console.log('Same day, no daily notification needed');
    }
}

// Helper function to get today's study hours
function getTodayStudyHours() {
    const userPrefix = currentUser ? `user_${currentUser.username}_` : '';
    const today = new Date().toDateString();
    const pomodoroSessions = parseInt(localStorage.getItem(userPrefix + 'pomodoroSessions') || '0');
    
    // Each pomodoro session is 25 minutes = 0.417 hours
    const pomodoroHours = (pomodoroSessions * 25) / 60;
    
    // Add any manual study progress
    const todayProgress = studyProgress.filter(p => 
        new Date(p.date).toDateString() === today
    );
    const manualHours = todayProgress.reduce((sum, p) => sum + p.hours, 0);
    
    return (pomodoroHours + manualHours).toFixed(1);
}

// Initialize notification system
function initializeNotificationSystem() {
    // Request browser notification permission
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            notificationPermission = permission === 'granted';
            if (!notificationPermission) {
                showPermissionBanner();
            }
        });
    }
    
    // Start daily reminder system
    startDailyReminders();
    
    // Start deadline checking
    startDeadlineChecking();
    
    // Load saved notifications
    loadNotifications();
    
    // Perform daily check
    dailyCheckOnLoad();
}

function showPermissionBanner() {
    const banner = document.createElement('div');
    banner.className = 'notification-permission-banner';
    banner.innerHTML = `
        <span>Enable browser notifications for better reminders!</span>
        <button onclick="enableNotifications()">Enable</button>
    `;
    document.body.appendChild(banner);
    
    setTimeout(() => {
        banner.remove();
    }, 10000);
}

function enableNotifications() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            notificationPermission = permission === 'granted';
            if (notificationPermission) {
                showNotification('Notifications Enabled!', 'Browser notifications are now active for StudyBuddy.', 'success');
                // Remove permission banner
                const banner = document.querySelector('.notification-permission-banner');
                if (banner) banner.remove();
            }
        });
    }
}

function showNotification(title, message, type = 'info', duration = 5000) {
    // Create in-app notification
    const notification = createInAppNotification(title, message, type);
    
    // Show browser notification if permission granted
    if (notificationPermission && 'Notification' in window) {
        const browserNotification = new Notification(title, {
            body: message,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%236C63FF"/></svg>',
            badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="10" fill="%236C63FF"/></svg>'
        });
        
        // Auto-close browser notification
        setTimeout(() => {
            browserNotification.close();
        }, duration);
    }
    
    // Play notification sound
    playNotificationSound();
    
    return notification;
}

function createInAppNotification(title, message, type) {
    const container = document.getElementById('notificationContainer');
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const id = Date.now().toString();
    notification.dataset.id = id;
    
    notification.innerHTML = `
        <div class="notification-header">
            <span class="notification-title">${title}</span>
            <button class="notification-close" onclick="removeNotification('${id}')">&times;</button>
        </div>
        <div class="notification-message">${message}</div>
        <div class="notification-time">${new Date().toLocaleTimeString()}</div>
        <div class="notification-progress"></div>
    `;
    
    container.appendChild(notification);
    
    // Auto-remove after 5 seconds with visual progress
    setTimeout(() => {
        removeNotification(id);
    }, 5000);
    
    // Add to notifications array
    notifications.push({
        id: id,
        title: title,
        message: message,
        type: type,
        timestamp: new Date().toISOString()
    });
    
    saveNotifications();
    
    return id;
}

// Enhanced showNotification function for easier use
function showNotificationSimple(message, type = 'info', title = null) {
    const notificationTitle = title || type.charAt(0).toUpperCase() + type.slice(1);
    return showNotification(notificationTitle, message, type);
}

function removeNotification(id) {
    const notification = document.querySelector(`[data-id="${id}"]`);
    if (notification) {
        notification.classList.add('removing');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }
    
    // Remove from notifications array
    notifications = notifications.filter(n => n.id !== id);
    saveNotifications();
}

function playNotificationSound() {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.1;
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Daily Reminder System
function startDailyReminders() {
    // Check for reminders every hour
    dailyReminderInterval = setInterval(() => {
        const hour = new Date().getHours();
        
        // Study reminder at 9 AM
        if (hour === 9) {
            showNotification('Study Reminder', 'Time to start your productive study session!', 'info');
        }
        
        // Task check reminder at 2 PM
        if (hour === 14) {
            const pendingTasks = tasks.filter(t => !t.completed);
            if (pendingTasks.length > 0) {
                showNotification('Task Reminder', `You have ${pendingTasks.length} pending tasks to complete!`, 'warning');
            }
        }
        
        // Evening summary at 8 PM
        if (hour === 20) {
            showDailySummary();
        }
    }, 3600000); // Check every hour
}

// Deadline Alert System
function startDeadlineChecking() {
    deadlineCheckInterval = setInterval(() => {
        const now = new Date();
        
        tasks.forEach(task => {
            if (task.deadline && !task.completed && !task.notified) {
                const deadline = new Date(task.deadline);
                const timeDiff = deadline - now;
                const hoursDiff = timeDiff / (1000 * 60 * 60);
                
                // Notify if deadline is within 2 hours
                if (hoursDiff <= 2 && hoursDiff > 0) {
                    showNotification('Deadline Alert', `Task "${task.text}" is due in ${Math.round(hoursDiff)} hours!`, 'error');
                    task.notified = true;
                    saveTasksToStorage();
                }
                
                // Notify if deadline has passed
                if (hoursDiff < 0) {
                    showNotification('Overdue Task', `Task "${task.text}" is overdue!`, 'error');
                    task.notified = true;
                    saveTasksToStorage();
                }
            }
        });
    }, 60000); // Check every minute
}

// Enhanced Daily Summary
function showDailySummary() {
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(t => 
        new Date(t.createdAt).toDateString() === today
    );
    
    const completedTasks = todayTasks.filter(t => t.completed);
    const pendingTasks = todayTasks.filter(t => !t.completed);
    const studyHours = getTodayStudyHours();
    
    const summary = `
        <div style="text-align: center;">
            <h3>Today's Summary</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1rem 0;">
                <div>
                    <h4 style="color: var(--success-color);">${completedTasks.length}</h4>
                    <p>Tasks Completed</p>
                </div>
                <div>
                    <h4 style="color: var(--warning-color);">${pendingTasks.length}</h4>
                    <p>Tasks Pending</p>
                </div>
                <div>
                    <h4 style="color: var(--primary-color);">${studyHours}h</h4>
                    <p>Study Hours</p>
                </div>
                <div>
                    <h4 style="color: var(--text-primary);">${calculateStudyStreak()}</h4>
                    <p>Day Streak</p>
                </div>
            </div>
            <p style="margin-top: 1rem; color: var(--text-secondary);">
                ${completedTasks.length > 0 ? 'Great job today! Keep up the excellent work!' : 'Start completing tasks to build momentum!'}
            </p>
        </div>
    `;
    
    const modal = document.getElementById('notificationModal');
    const content = document.getElementById('dailySummaryContent');
    
    content.innerHTML = summary;
    modal.style.display = 'block';
    
    // Also show as notification
    showNotification('Daily Summary', `Completed: ${completedTasks.length}, Pending: ${pendingTasks.length}, Study: ${studyHours}h`, 'info');
}

// Storage Functions for Notifications
function saveNotifications() {
    localStorage.setItem('notifications', JSON.stringify(notifications.slice(-50))); // Keep last 50 notifications
}

function loadNotifications() {
    const saved = localStorage.getItem('notifications');
    if (saved) {
        notifications = JSON.parse(saved);
    }
}

function updateGoalProgress(goalId, increment) {
    const goal = goals.find(g => g.id === goalId);
    if (goal) {
        goal.current = Math.min(goal.current + increment, goal.target);
        goal.completed = goal.current >= goal.target;
        saveGoalsToStorage();
        renderGoals();
        updateDashboardStats();
        
        if (goal.completed) {
            showNotification('Goal Completed!', `Congratulations! You've completed "${goal.text}"! 🎉`, 'success');
        } else {
            showNotification('Progress Updated', `"${goal.text}" progress updated to ${goal.current}/${goal.target}`, 'info');
        }
    }
}

function deleteGoal(goalId) {
    if (confirm('Are you sure you want to delete this goal?')) {
        goals = goals.filter(g => g.id !== goalId);
        saveGoalsToStorage();
        renderGoals();
        updateDashboardStats();
        showNotification('Goal Deleted', 'Goal has been removed successfully.', 'info');
    }
}

function saveGoalsToStorage() {
    if (!currentUser) return;
    const userPrefix = `user_${currentUser.username}_`;
    localStorage.setItem(userPrefix + 'goals', JSON.stringify(goals));
}

function loadGoalsFromStorage() {
    if (!currentUser) return;
    const userPrefix = `user_${currentUser.username}_`;
    const saved = localStorage.getItem(userPrefix + 'goals');
    if (saved) {
        goals = JSON.parse(saved);
    }
}

// 3D Particle System
function initializeParticles() {
    const particlesContainer = document.getElementById('particles');
    
    // Create 10 particles
    for (let i = 1; i <= 10; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.width = Math.random() * 6 + 2 + 'px';
        particle.style.height = particle.style.width;
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Mouse Interaction for 3D Effects
function setupMouseInteraction() {
    let mouseX = 0;
    let mouseY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        
        // Subtle parallax effect on background
        document.body.style.setProperty('--mouse-x', mouseX);
        document.body.style.setProperty('--mouse-y', mouseY);
        
        // Apply 3D tilt to cards on mouse move
        const cards = document.querySelectorAll('.card, .stat-card, .task-card, .auth-card, .pomodoro-container');
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const cardX = rect.left + rect.width / 2;
            const cardY = rect.top + rect.height / 2;
            
            const angleX = (e.clientY - cardY) * 0.01;
            const angleY = (e.clientX - cardX) * -0.01;
            
            if (card.matches(':hover')) {
                card.style.transform = `translateY(-5px) rotateX(${angleX}deg) rotateY(${angleY}deg)`;
            }
        });
    });
    
    // Reset card transforms when mouse leaves
    document.addEventListener('mouseleave', () => {
        const cards = document.querySelectorAll('.card, .stat-card, .task-card, .auth-card, .pomodoro-container');
        cards.forEach(card => {
            if (!card.matches(':hover')) {
                card.style.transform = '';
            }
        });
    });
}

function initializeApp() {
    // Load data from localStorage
    loadDataFromStorage();
    
    // Initialize dark mode
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-mode');
    }
    
    // Generate timetable
    generateTimetable();
    
    // Initialize charts
    initializeCharts();
    
    // Update dashboard stats
    updateDashboardStats();
}

function setupEventListeners() {
    // Authentication event listeners
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        login(username, password);
    });
    
    // Add ripple effect to login button
    const loginBtn = document.querySelector('.auth-btn-3d');
    loginBtn.addEventListener('click', function(e) {
        createRipple(e, this);
    });
    
    // Add 3D mouse tracking to login card
    const loginCard = document.querySelector('.auth-card-3d');
    if (loginCard) {
        loginCard.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        
        loginCard.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    }
    
    document.getElementById('signupForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;
        signup(username, email, password, confirmPassword);
    });
    
    document.getElementById('showSignup').addEventListener('click', function(e) {
        e.preventDefault();
        hideError('loginError');
        showSignup();
    });
    
    document.getElementById('showLogin').addEventListener('click', function(e) {
        e.preventDefault();
        hideError('signupError');
        showLogin();
    });
    
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            showPage(page);
        });
    });
    
    // Dark mode toggle
    document.getElementById('darkModeToggle').addEventListener('click', toggleDarkMode);
    
    // Task Management
    document.getElementById('addTaskBtn').addEventListener('click', addTask);
    document.getElementById('taskInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    // Task filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterTasks(this.dataset.filter);
        });
    });
    
    // Task search
    document.getElementById('taskSearch').addEventListener('input', searchTasks);
    
    // Smart Daily Schedule System
    document.getElementById('addScheduleBtn').addEventListener('click', addScheduleItem);
    document.getElementById('scheduleTask').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addScheduleItem();
    });
    
    // Study Progress
    document.getElementById('addProgressBtn').addEventListener('click', addStudyProgress);
    
    // Goals
    document.getElementById('setGoalBtn').addEventListener('click', setGoal);
    
    // Pomodoro Timer
    document.getElementById('startTimer').addEventListener('click', startPomodoro);
    document.getElementById('pauseTimer').addEventListener('click', pausePomodoro);
    document.getElementById('resetTimer').addEventListener('click', resetPomodoro);
    
    // Modal
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });
}

// Page Navigation
function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(pageName).classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-page="${pageName}"]`).classList.add('active');
    
    // Update page-specific data
    if (pageName === 'dashboard') {
        updateDashboardStats();
        updateMotivationalQuote();
    } else if (pageName === 'tasks') {
        renderTasks();
    } else if (pageName === 'progress') {
        updateProgressCharts();
    } else if (pageName === 'goals') {
        renderGoals();
    } else if (pageName === 'analytics') {
        updateAnalytics();
    }
}

// Dark Mode
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
}

// Dashboard Functions
function updateDashboardStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const studyHoursToday = getTodayStudyHours();
    const productivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
    document.getElementById('studyHoursToday').textContent = studyHoursToday + 'h';
    document.getElementById('productivityPercent').textContent = productivity + '%';
    
    // Update study streak
    const streak = calculateStudyStreak();
    document.getElementById('studyStreak').textContent = streak;
    
    // Update today's tasks
    updateTodayTasks();
}

function updateMotivationalQuote() {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    document.getElementById('motivationalQuote').textContent = `"${randomQuote.text}"`;
    document.getElementById('quoteAuthor').textContent = `- ${randomQuote.author}`;
}

function updateTodayTasks() {
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(task => {
        if (!task.deadline) return false;
        return new Date(task.deadline).toDateString() === today && !task.completed;
    });
    
    const todayTasksList = document.getElementById('todayTasksList');
    if (todayTasks.length === 0) {
        todayTasksList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No tasks for today!</p>';
    } else {
        todayTasksList.innerHTML = todayTasks.map(task => `
            <div class="task-item">
                <input type="checkbox" class="task-checkbox" onchange="toggleTask('${task.id}')">
                <span class="task-text">${task.text}</span>
                <span class="task-priority priority-${task.priority}">${task.priority}</span>
            </div>
        `).join('');
    }
}

function getTodayStudyHours() {
    const today = new Date().toDateString();
    const todayProgress = studyProgress.filter(progress => 
        new Date(progress.date).toDateString() === today
    );
    return todayProgress.reduce((total, progress) => total + progress.hours, 0);
}

function calculateStudyStreak() {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        
        const dayProgress = studyProgress.filter(progress => 
            new Date(progress.date).toDateString() === dateString
        );
        
        if (dayProgress.length > 0) {
            streak++;
        } else if (i > 0) {
            break;
        }
    }
    
    return streak;
}

// Task Management
function addTask() {
    const input = document.getElementById('taskInput');
    const priority = document.getElementById('taskPriority').value;
    const deadline = document.getElementById('taskDeadline').value;
    
    if (input.value.trim() === '') {
        showNotification('Please enter a task!', 'error');
        return;
    }
    
    const task = {
        id: Date.now().toString(),
        text: input.value.trim(),
        priority: priority,
        deadline: deadline,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(task);
    saveTasksToStorage();
    
    input.value = '';
    renderTasks();
    updateDashboardStats();
    showNotification('Task Added', `"${task.text}" has been added to your tasks!`, 'success');
}

function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    const filter = document.querySelector('.filter-btn.active').dataset.filter;
    const searchTerm = document.getElementById('taskSearch').value.toLowerCase();
    
    let filteredTasks = tasks;
    
    // Apply filter
    if (filter === 'today') {
        const today = new Date().toDateString();
        filteredTasks = tasks.filter(task => {
            if (!task.deadline) return false;
            return new Date(task.deadline).toDateString() === today;
        });
    } else if (filter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (filter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // Apply search
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task => 
            task.text.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No tasks found!</p>';
        return;
    }
    
    tasksList.innerHTML = filteredTasks.map(task => `
        <div class="task-card ${task.completed ? 'completed' : ''}">
            <div class="task-header">
                <div class="task-title">${task.text}</div>
                <div class="task-actions">
                    <button class="task-btn" onclick="toggleTask('${task.id}')">
                        <i class="fas fa-${task.completed ? 'undo' : 'check'}"></i>
                    </button>
                    <button class="task-btn" onclick="deleteTask('${task.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="task-meta">
                <span class="task-priority priority-${task.priority}">${task.priority}</span>
                ${task.deadline ? `<span><i class="fas fa-calendar"></i> ${new Date(task.deadline).toLocaleDateString()}</span>` : ''}
            </div>
        </div>
    `).join('');
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;
        saveTasksToStorage();
        renderTasks();
        updateDashboardStats();
        updateProgressCharts();
        
        if (task.completed) {
            showNotification('Task Completed!', `"${task.text}" has been marked as complete! Great job!`, 'success');
        } else {
            showNotification('Task Reopened', `"${task.text}" has been reopened!`, 'info');
        }
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasksToStorage();
    renderTasks();
    updateDashboardStats();
    showNotification('Task deleted!', 'info');
}

function filterTasks(filter) {
    renderTasks();
}

function searchTasks() {
    renderTasks();
}

// Timetable Functions
function generateTimetable() {
    const tbody = document.getElementById('timetableBody');
    const timeSlots = [
        '8:00-9:00', '9:00-10:00', '10:00-11:00', '11:00-12:00',
        '12:00-1:00', '1:00-2:00', '2:00-3:00', '3:00-4:00', '4:00-5:00'
    ];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    tbody.innerHTML = timeSlots.map(slot => `
        <tr>
            <td>${slot}</td>
            ${days.map(day => `
                <td contenteditable="true" data-day="${day}" data-time="${slot}" 
                    onblur="updateTimetableCell(this)"></td>
            `).join('')}
        </tr>
    `).join('');
    
    // Load saved timetable
    loadTimetable();
}

function updateTimetableCell(cell) {
    const day = cell.dataset.day;
    const time = cell.dataset.time;
    const value = cell.textContent.trim();
    
    if (!timetable[day]) timetable[day] = {};
    timetable[day][time] = value;
}

function saveTimetable() {
    if (!currentUser) return;
    localStorage.setItem(`user_${currentUser.username}_timetable`, JSON.stringify(timetable));
    showNotification('Timetable saved!', 'success');
}

function loadTimetable() {
    if (!currentUser) return;
    const saved = localStorage.getItem(`user_${currentUser.username}_timetable`);
    if (saved) {
        timetable = JSON.parse(saved);
        
        // Populate cells
        Object.keys(timetable).forEach(day => {
            Object.keys(timetable[day]).forEach(time => {
                const cell = document.querySelector(`[data-day="${day}"][data-time="${time}"]`);
                if (cell) {
                    cell.textContent = timetable[day][time];
                }
            });
        });
    }
}

function clearTimetable() {
    if (confirm('Are you sure you want to clear the timetable?')) {
        timetable = {};
        localStorage.removeItem('timetable');
        generateTimetable();
        showNotification('Timetable cleared!', 'info');
    }
}

// Study Progress Functions
function addStudyProgress() {
    const subject = document.getElementById('subjectName').value;
    const hours = parseFloat(document.getElementById('studyHours').value);
    
    if (!subject || !hours || hours <= 0) {
        showNotification('Please enter valid subject and hours!', 'error');
        return;
    }
    
    const progress = {
        id: Date.now().toString(),
        subject: subject,
        hours: hours,
        date: new Date().toISOString()
    };
    
    studyProgress.push(progress);
    saveProgressToStorage();
    
    document.getElementById('subjectName').value = '';
    document.getElementById('studyHours').value = '';
    
    updateProgressCharts();
    updateDashboardStats();
    showNotification('Study progress added!', 'success');
}

function initializeCharts() {
    // Destroy existing charts before creating new ones
    destroyAllCharts();
    
    // Daily Chart
    const dailyCtx = document.getElementById('dailyChart').getContext('2d');
    charts.daily = new Chart(dailyCtx, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Study Hours',
                data: [],
                backgroundColor: 'rgba(108, 99, 255, 0.8)',
                borderColor: 'rgba(108, 99, 255, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // Weekly Chart
    const weeklyCtx = document.getElementById('weeklyChart').getContext('2d');
    charts.weekly = new Chart(weeklyCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Study Hours',
                data: [0, 0, 0, 0, 0, 0, 0],
                backgroundColor: 'rgba(108, 99, 255, 0.2)',
                borderColor: 'rgba(108, 99, 255, 1)',
                borderWidth: 2,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // Subject Chart
    const subjectCtx = document.getElementById('subjectChart').getContext('2d');
    charts.subject = new Chart(subjectCtx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    'rgba(108, 99, 255, 0.8)',
                    'rgba(255, 107, 107, 0.8)',
                    'rgba(76, 175, 80, 0.8)',
                    'rgba(255, 152, 0, 0.8)',
                    'rgba(33, 150, 243, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
    
    // Analytics Trend Chart
    const trendCtx = document.getElementById('trendChart');
    if (trendCtx) {
        charts.trend = new Chart(trendCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Productivity Trend',
                    data: [],
                    backgroundColor: 'rgba(108, 99, 255, 0.2)',
                    borderColor: 'rgba(108, 99, 255, 1)',
                    borderWidth: 2,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }
}

function destroyAllCharts() {
    // Destroy all existing chart instances
    Object.keys(charts).forEach(key => {
        if (charts[key] && typeof charts[key].destroy === 'function') {
            charts[key].destroy();
            charts[key] = null;
        }
    });
}

function updateProgressCharts() {
    // Check if charts exist, if not initialize them
    if (!charts.daily || !charts.weekly || !charts.subject) {
        initializeCharts();
        return;
    }
    
    try {
        // Update daily chart with last 7 days
        const last7Days = [];
        const dailyHours = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toDateString();
            
            last7Days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            
            const dayProgress = studyProgress.filter(p => 
                new Date(p.date).toDateString() === dateStr
            );
            
            dailyHours.push(dayProgress.reduce((sum, p) => sum + p.hours, 0));
        }
        
        charts.daily.data.labels = last7Days;
        charts.daily.data.datasets[0].data = dailyHours;
        charts.daily.update('none'); // Use 'none' mode for better performance
        
        // Update weekly chart
        const weeklyHours = [0, 0, 0, 0, 0, 0, 0];
        studyProgress.forEach(progress => {
            const day = new Date(progress.date).getDay();
            weeklyHours[day === 0 ? 6 : day - 1] += progress.hours;
        });
        
        charts.weekly.data.datasets[0].data = weeklyHours;
        charts.weekly.update('none');
        
        // Update subject chart
        const subjectData = {};
        studyProgress.forEach(progress => {
            if (!subjectData[progress.subject]) {
                subjectData[progress.subject] = 0;
            }
            subjectData[progress.subject] += progress.hours;
        });
        
        charts.subject.data.labels = Object.keys(subjectData);
        charts.subject.data.datasets[0].data = Object.values(subjectData);
        charts.subject.update('none');
        
    } catch (error) {
        console.error('Error updating charts:', error);
        // Reinitialize charts if there's an error
        initializeCharts();
    }
}

// Goal Setting Functions
function setGoal() {
    // Safe DOM access with null checks
    const goalInputElement = document.getElementById('goalInput');
    const goalTargetElement = document.getElementById('goalTarget');
    const goalTypeElement = document.getElementById('goalType');
    
    // Check if elements exist
    if (!goalInputElement) {
        console.error('goalInput element not found');
        showNotification('Error', 'Goal input field not found!', 'error');
        return;
    }
    
    if (!goalTargetElement) {
        console.error('goalTarget element not found');
        showNotification('Error', 'Goal target field not found!', 'error');
        return;
    }
    
    // Validate inputs
    const goalText = goalInputElement.value.trim();
    const targetValue = goalTargetElement.value;
    const goalType = goalTypeElement ? goalTypeElement.value : 'daily';
    
    if (!goalText) {
        showNotification('Error', 'Please enter a goal description!', 'error');
        goalInputElement.focus();
        return;
    }
    
    if (!targetValue || parseInt(targetValue) <= 0) {
        showNotification('Error', 'Please enter a valid target value!', 'error');
        goalTargetElement.focus();
        return;
    }
    
    // Create goal object
    const goal = {
        id: Date.now().toString(),
        text: goalText,
        type: goalType,
        target: parseInt(targetValue),
        current: 0,
        createdAt: new Date().toISOString(),
        completed: false
    };
    
    // Add to goals array and save
    goals.push(goal);
    saveGoalsToStorage();
    
    // Clear form
    goalInputElement.value = '';
    goalTargetElement.value = '';
    if (goalTypeElement) {
        goalTypeElement.value = 'daily';
    }
    
    // Update UI
    renderGoals();
    updateDashboardStats();
    
    // Show success notification
    showNotification('Goal Set!', `"${goal.text}" has been added to your goals! Target: ${goal.target} ${goalType}`, 'success');
    
    console.log('Goal created successfully:', goal);
}

function renderGoals() {
    const goalsList = document.getElementById('currentGoalsList');
    const progressBars = document.getElementById('goalProgressBars');
    
    // Safe DOM access
    if (!goalsList || !progressBars) {
        console.error('Goal display elements not found');
        return;
    }
    
    if (goals.length === 0) {
        goalsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No goals set yet!</p>';
        progressBars.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Set a goal to track progress!</p>';
        return;
    }
    
    // Render current goals list
    goalsList.innerHTML = goals.map(goal => {
        const progressPercentage = Math.min((goal.current / goal.target) * 100, 100);
        const isCompleted = goal.current >= goal.target;
        const typeIcon = goal.type === 'daily' ? '📅' : goal.type === 'weekly' ? '📊' : '✅';
        
        return `
            <div class="goal-item ${isCompleted ? 'completed' : ''}" data-goal-id="${goal.id}">
                <div class="goal-header">
                    <h4>${typeIcon} ${goal.text}</h4>
                    <span class="goal-type">${goal.type}</span>
                </div>
                <div class="goal-stats">
                    <span class="goal-progress-text">${goal.current} / ${goal.target}</span>
                    <span class="goal-percentage">${Math.round(progressPercentage)}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill ${isCompleted ? 'completed' : ''}" style="width: ${progressPercentage}%"></div>
                </div>
                <div class="goal-actions">
                    <button class="btn-increment" onclick="updateGoalProgress('${goal.id}', 1)">
                        <i class="fas fa-plus"></i> Add Progress
                    </button>
                    <button class="btn-delete" onclick="deleteGoal('${goal.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    // Render progress bars section
    progressBars.innerHTML = goals.map(goal => {
        const percentage = Math.min((goal.current / goal.target) * 100, 100);
        return `
            <div class="goal-item">
                <div class="goal-info">
                    <h4>${goal.type === 'daily' ? 'Daily Study' : goal.type === 'weekly' ? 'Weekly Study' : 'Daily Tasks'}</h4>
                    <p>${goal.current} / ${goal.target} (${Math.round(percentage)}%)</p>
                </div>
                <div class="goal-progress-bar">
                    <div class="goal-progress-fill" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

function deleteGoal(goalId) {
    goals = goals.filter(g => g.id !== goalId);
    saveGoalsToStorage();
    renderGoals();
    showNotification('Goal deleted!', 'info');
}

function getWeeklyStudyHours() {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    
    return studyProgress.filter(progress => 
        new Date(progress.date) >= weekStart
    ).reduce((total, progress) => total + progress.hours, 0);
}

// Pomodoro Timer Functions
function startPomodoro() {
    if (!isPomodoroRunning) {
        isPomodoroRunning = true;
        pomodoroTimer = setInterval(updatePomodoro, 1000);
        document.getElementById('startTimer').disabled = true;
    }
}

function pausePomodoro() {
    if (isPomodoroRunning) {
        isPomodoroRunning = false;
        clearInterval(pomodoroTimer);
        document.getElementById('startTimer').disabled = false;
    }
}

function resetPomodoro() {
    pausePomodoro();
    pomodoroTime = 25 * 60;
    updatePomodoroDisplay();
}

function updatePomodoro() {
    pomodoroTime--;
    updatePomodoroDisplay();
    
    if (pomodoroTime <= 0) {
        pausePomodoro();
        completePomodoroSession();
    }
}

function updatePomodoroDisplay() {
    const minutes = Math.floor(pomodoroTime / 60);
    const seconds = pomodoroTime % 60;
    document.getElementById('timerDisplay').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function completePomodoroSession() {
    if (!currentUser) return;
    
    const userPrefix = `user_${currentUser.username}_`;
    const sessions = parseInt(localStorage.getItem(userPrefix + 'pomodoroSessions') || '0') + 1;
    const totalTime = parseFloat(localStorage.getItem(userPrefix + 'totalFocusTime') || '0') + 25/60;
    
    localStorage.setItem(userPrefix + 'pomodoroSessions', sessions);
    localStorage.setItem(userPrefix + 'totalFocusTime', totalTime);
    
    document.getElementById('sessionsCompleted').textContent = sessions;
    document.getElementById('totalFocusTime').textContent = totalTime.toFixed(1) + 'h';
    
    showNotification('Pomodoro Complete!', 'Great work! You completed a 25-minute focus session. Take a 5-minute break!', 'success');
    resetPomodoro();
}

// Analytics Functions
function updateAnalytics() {
    const completionRate = tasks.length > 0 ? 
        Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0;
    
    const consistency = calculateStudyConsistency();
    const productivity = calculateProductivityScore();
    
    document.getElementById('completionRate').textContent = completionRate + '%';
    document.getElementById('consistencyRate').textContent = consistency + '%';
    document.getElementById('productivityScore').textContent = productivity + '%';
    
    // Update progress circles
    updateProgressCircle('completionRate', completionRate);
    updateProgressCircle('consistencyRate', consistency);
    updateProgressCircle('productivityScore', productivity);
    
    // Generate AI suggestions
    generateAISuggestions();
    
    // Update trend chart
    updateTrendChart();
}

function updateProgressCircle(elementId, percentage) {
    const circle = document.getElementById(elementId).parentElement;
    const degree = (percentage / 100) * 360;
    circle.style.background = `conic-gradient(var(--primary-color) ${degree}deg, var(--border-color) ${degree}deg)`;
}

function calculateStudyConsistency() {
    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        
        const dayProgress = studyProgress.filter(p => 
            new Date(p.date).toDateString() === dateString
        );
        
        last30Days.push(dayProgress.length > 0);
    }
    
    const studyDays = last30Days.filter(day => day).length;
    return Math.round((studyDays / 30) * 100);
}

function calculateProductivityScore() {
    const taskScore = tasks.length > 0 ? 
        (tasks.filter(t => t.completed).length / tasks.length) * 50 : 0;
    
    const studyScore = Math.min(getTodayStudyHours() * 10, 50);
    
    return Math.round(taskScore + studyScore);
}

function generateAISuggestions() {
    const suggestions = [];
    const studyHours = getTodayStudyHours();
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = tasks.filter(t => !t.completed).length;
    
    if (studyHours < 2) {
        suggestions.push({
            text: "Consider increasing your study hours today for better productivity.",
            type: "improvement"
        });
    }
    
    if (pendingTasks > 5) {
        suggestions.push({
            text: "You have many pending tasks. Try breaking them into smaller, manageable chunks.",
            type: "task"
        });
    }
    
    if (completedTasks === 0 && tasks.length > 0) {
        suggestions.push({
            text: "Start with the easiest task to build momentum for the day.",
            type: "motivation"
        });
    }
    
    if (studyHours >= 4) {
        suggestions.push({
            text: "Great job studying today! Remember to take regular breaks.",
            type: "encouragement"
        });
    }
    
    const suggestionsList = document.getElementById('suggestionsList');
    if (suggestions.length === 0) {
        suggestionsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Keep up the good work!</p>';
    } else {
        suggestionsList.innerHTML = suggestions.map(suggestion => `
            <div class="suggestion-item">
                <p>${suggestion.text}</p>
                <small>Type: ${suggestion.type}</small>
            </div>
        `).join('');
    }
}

function updateTrendChart() {
    if (!charts.trend) return;
    
    const last14Days = [];
    const trendData = [];
    
    for (let i = 13; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toLocaleDateString();
        
        // Calculate productivity for this day
        const dayTasks = tasks.filter(t => 
            new Date(t.createdAt).toLocaleDateString() === dateString
        );
        const dayStudy = studyProgress.filter(p => 
            new Date(p.date).toLocaleDateString() === dateString
        );
        
        const taskScore = dayTasks.length > 0 ? 
            (dayTasks.filter(t => t.completed).length / dayTasks.length) * 50 : 0;
        const studyScore = Math.min(dayStudy.reduce((sum, p) => sum + p.hours, 0) * 10, 50);
        const productivity = Math.round(taskScore + studyScore);
        
        last14Days.push(dateString);
        trendData.push(productivity);
    }
    
    charts.trend.data.labels = last14Days;
    charts.trend.data.datasets[0].data = trendData;
    charts.trend.update();
}

// Daily Summary
function showDailySummary() {
    const lastShown = localStorage.getItem('lastDailySummary');
    const today = new Date().toDateString();
    
    if (lastShown !== today) {
        setTimeout(() => {
            const modal = document.getElementById('notificationModal');
            const content = document.getElementById('dailySummaryContent');
            
            const completedToday = tasks.filter(t => 
                t.completed && new Date(t.updatedAt || t.createdAt).toDateString() === today
            ).length;
            
            const studyHours = getTodayStudyHours();
            const pendingTasks = tasks.filter(t => !t.completed).length;
            
            content.innerHTML = `
                <div style="text-align: center;">
                    <h3>Today's Summary</h3>
                    <p style="margin: 1rem 0;">Here's how you did today:</p>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1rem 0;">
                        <div>
                            <h4 style="color: var(--primary-color);">${completedToday}</h4>
                            <p>Tasks Completed</p>
                        </div>
                        <div>
                            <h4 style="color: var(--primary-color);">${studyHours}h</h4>
                            <p>Study Hours</p>
                        </div>
                        <div>
                            <h4 style="color: var(--primary-color);">${pendingTasks}</h4>
                            <p>Pending Tasks</p>
                        </div>
                        <div>
                            <h4 style="color: var(--primary-color);">${calculateStudyStreak()}</h4>
                            <p>Day Streak</p>
                        </div>
                    </div>
                    <p style="margin-top: 1rem; color: var(--text-secondary);">Keep up the great work!</p>
                </div>
            `;
            
            modal.style.display = 'block';
            localStorage.setItem('lastDailySummary', today);
        }, 2000);
    }
}

// Storage Functions
function loadDataFromStorage() {
    if (!currentUser) return;
    
    // Load user-specific data
    const userPrefix = `user_${currentUser.username}_`;
    
    // Load tasks
    const savedTasks = localStorage.getItem(userPrefix + 'tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    
    // Load goals
    const savedGoals = localStorage.getItem(userPrefix + 'goals');
    if (savedGoals) {
        goals = JSON.parse(savedGoals);
    }
    
    // Load study progress
    const savedProgress = localStorage.getItem(userPrefix + 'studyProgress');
    if (savedProgress) {
        studyProgress = JSON.parse(savedProgress);
    }
    
    // Load timetable
    const savedTimetable = localStorage.getItem(userPrefix + 'timetable');
    if (savedTimetable) {
        timetable = JSON.parse(savedTimetable);
    }
    
    // Load pomodoro stats
    const sessions = localStorage.getItem(userPrefix + 'pomodoroSessions');
    const totalTime = localStorage.getItem(userPrefix + 'totalFocusTime');
    
    if (sessions) {
        document.getElementById('sessionsCompleted').textContent = sessions;
    }
    if (totalTime) {
        document.getElementById('totalFocusTime').textContent = parseFloat(totalTime).toFixed(1) + 'h';
    }
}

function saveTasksToStorage() {
    if (!currentUser) return;
    localStorage.setItem(`user_${currentUser.username}_tasks`, JSON.stringify(tasks));
}

function saveGoalsToStorage() {
    if (!currentUser) return;
    localStorage.setItem(`user_${currentUser.username}_goals`, JSON.stringify(goals));
}

function saveProgressToStorage() {
    if (!currentUser) return;
    localStorage.setItem(`user_${currentUser.username}_studyProgress`, JSON.stringify(studyProgress));
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        z-index: 3000;
        animation: slideIn 0.3s ease;
        box-shadow: var(--shadow-lg);
    `;
    
    const colors = {
        success: 'var(--success-color)',
        error: 'var(--danger-color)',
        info: 'var(--primary-color)',
        warning: 'var(--warning-color)'
    };
    
    notification.style.background = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function closeModal() {
    document.getElementById('notificationModal').style.display = 'none';
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Load dashboard data on startup
function loadDashboardData() {
    if (!currentUser) return;
    
    updateDashboardStats();
    updateMotivationalQuote();
    renderTasks();
    renderGoals();
    updateProgressCharts();
    updateAnalytics();
    // showDailySummary() is now handled by the notification system
}

// Cleanup functions for intervals
function cleanupNotificationSystem() {
    if (dailyReminderInterval) {
        clearInterval(dailyReminderInterval);
    dailyReminderInterval = null;
    }
    
    if (deadlineCheckInterval) {
        clearInterval(deadlineCheckInterval);
        deadlineCheckInterval = null;
    }
}

// Call cleanup on logout
function logout() {
    cleanupNotificationSystem();
    destroyAllCharts(); // Clean up charts on logout
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
    showNotification('Logged Out', 'You have been successfully logged out.', 'info');
}
