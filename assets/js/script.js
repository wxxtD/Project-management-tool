// Project Management Tool JavaScript

// DOM Elements
const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav-item a');
const pageTitle = document.getElementById('page-title');
const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');

// Modals
const projectModal = document.getElementById('project-modal');
const taskModal = document.getElementById('task-modal');
const memberModal = document.getElementById('member-modal');
const closeButtons = document.querySelectorAll('.close-btn');

// Buttons
const addProjectBtn = document.getElementById('add-project-btn');
const createProjectBtn = document.getElementById('create-project-btn');
const addTaskBtn = document.getElementById('add-task-btn');
const addMemberBtn = document.getElementById('add-member-btn');

// Forms
const projectForm = document.getElementById('project-form');
const taskForm = document.getElementById('task-form');
const memberForm = document.getElementById('member-form');

// App State
let currentUser = {
    id: 1,
    name: "Belaid Amine",
    role: "Administrator"
};

let projects = [];
let tasks = [];
let teamMembers = [];
let currentView = 'dashboard';

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Load data from localStorage
    loadData();
    
    // Set up event listeners
    setupEventListeners();
    
    // Render initial view
    renderView(currentView);
    
    // Update stats
    updateStats();
});

// Set up event listeners
function setupEventListeners() {
    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            switchView(view);
        });
    });
    
    // Menu toggle for mobile
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });
    
    // Modal close buttons
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            this.closest('.modal').classList.remove('show');
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
        }
    });
    
    // Modal buttons
    addProjectBtn.addEventListener('click', openProjectModal);
    createProjectBtn.addEventListener('click', openProjectModal);
    addTaskBtn.addEventListener('click', openTaskModal);
    addMemberBtn.addEventListener('click', openMemberModal);
    
    // Form submissions
    projectForm.addEventListener('submit', handleProjectSubmit);
    taskForm.addEventListener('submit', handleTaskSubmit);
    memberForm.addEventListener('submit', handleMemberSubmit);
}

// Switch between views
function switchView(view) {
    // Update current view
    currentView = view;
    
    // Update active nav item
    navItems.forEach(item => {
        const itemView = item.getAttribute('data-view');
        if (itemView === view) {
            item.parentElement.classList.add('active');
        } else {
            item.parentElement.classList.remove('active');
        }
    });
    
    // Show the selected view
    views.forEach(viewElement => {
        if (viewElement.id === `${view}-view`) {
            viewElement.classList.add('active');
        } else {
            viewElement.classList.remove('active');
        }
    });
    
    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        projects: 'Projects',
        tasks: 'Tasks',
        team: 'Team',
        analytics: 'Analytics',
        calendar: 'Calendar'
    };
    
    pageTitle.textContent = titles[view] || 'Dashboard';
    
    // Render the view content
    renderView(view);
}

// Render view content
function renderView(view) {
    switch(view) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'projects':
            renderProjects();
            break;
        case 'tasks':
            renderTasks();
            break;
        case 'team':
            renderTeam();
            break;
        case 'analytics':
            renderAnalytics();
            break;
        case 'calendar':
            renderCalendar();
            break;
    }
}

// Render dashboard
function renderDashboard() {
    // Update stats
    updateStats();
    
    // Render recent projects
    renderRecentProjects();
    
    // Render upcoming tasks
    renderUpcomingTasks();
}

// Update statistics
function updateStats() {
    document.getElementById('total-projects').textContent = projects.length;
    
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    const pendingTasks = tasks.filter(task => task.status !== 'completed').length;
    
    document.getElementById('completed-tasks').textContent = completedTasks;
    document.getElementById('pending-tasks').textContent = pendingTasks;
    document.getElementById('team-members').textContent = teamMembers.length;
}

// Render recent projects
function renderRecentProjects() {
    const container = document.getElementById('recent-projects-list');
    container.innerHTML = '';
    
    // Get last 4 projects
    const recentProjects = projects.slice(-4);
    
    if (recentProjects.length === 0) {
        container.innerHTML = '<p class="no-data">No projects yet. Create your first project!</p>';
        return;
    }
    
    recentProjects.forEach(project => {
        const projectElement = document.createElement('div');
        projectElement.className = 'project-card';
        
        // Calculate progress
        const projectTasks = tasks.filter(task => task.projectId === project.id);
        const completedTasks = projectTasks.filter(task => task.status === 'completed').length;
        const progress = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;
        
        projectElement.innerHTML = `
            <div class="project-header">
                <h4>${project.name}</h4>
                <div class="project-meta">
                    <span>${project.startDate} - ${project.endDate}</span>
                    <span>${projectTasks.length} tasks</span>
                </div>
            </div>
            <div class="project-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%; background: ${getProgressColor(progress)};"></div>
                </div>
                <div class="progress-info">
                    <span>${progress}% completed</span>
                    <span>${completedTasks}/${projectTasks.length} tasks</span>
                </div>
            </div>
        `;
        
        container.appendChild(projectElement);
    });
}

// Get progress bar color based on completion percentage
function getProgressColor(progress) {
    if (progress >= 75) return '#2ecc71';
    if (progress >= 50) return '#3498db';
    if (progress >= 25) return '#f39c12';
    return '#e74c3c';
}

// Render upcoming tasks
function renderUpcomingTasks() {
    const container = document.getElementById('upcoming-tasks-list');
    container.innerHTML = '';
    
    // Get upcoming tasks (not completed, sorted by due date)
    const upcomingTasks = tasks
        .filter(task => task.status !== 'completed')
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);
    
    if (upcomingTasks.length === 0) {
        container.innerHTML = '<p class="no-data">No upcoming tasks.</p>';
        return;
    }
    
    upcomingTasks.forEach(task => {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item';
        
        const project = projects.find(p => p.id === task.projectId);
        const assignee = teamMembers.find(m => m.id === task.assigneeId);
        const isOverdue = new Date(task.dueDate) < new Date();
        
        taskElement.innerHTML = `
            <div class="task-status status-${task.status}"></div>
            <div class="task-info">
                <h4>${task.title}</h4>
                <p>${project ? project.name : 'Unknown Project'}</p>
                <div class="task-meta">
                    <span class="task-assignee">${assignee ? assignee.name : 'Unassigned'}</span>
                    <span class="task-due-date ${isOverdue ? 'overdue' : ''}">${formatDate(task.dueDate)}</span>
                </div>
            </div>
        `;
        
        container.appendChild(taskElement);
    });
}

// Render projects view
function renderProjects() {
    const container = document.getElementById('all-projects-list');
    container.innerHTML = '';
    
    if (projects.length === 0) {
        container.innerHTML = '<p class="no-data">No projects yet. Create your first project!</p>';
        return;
    }
    
    projects.forEach(project => {
        const projectElement = document.createElement('div');
        projectElement.className = 'project-card';
        
        // Calculate progress
        const projectTasks = tasks.filter(task => task.projectId === project.id);
        const completedTasks = projectTasks.filter(task => task.status === 'completed').length;
        const progress = projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;
        
        projectElement.innerHTML = `
            <div class="project-header">
                <h4>${project.name}</h4>
                <div class="project-meta">
                    <span>${project.startDate} - ${project.endDate}</span>
                    <span>${projectTasks.length} tasks</span>
                </div>
            </div>
            <div class="project-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%; background: ${getProgressColor(progress)};"></div>
                </div>
                <div class="progress-info">
                    <span>${progress}% completed</span>
                    <span>${completedTasks}/${projectTasks.length} tasks</span>
                </div>
            </div>
        `;
        
        container.appendChild(projectElement);
    });
}

// Render tasks view
function renderTasks() {
    const container = document.getElementById('all-tasks-list');
    container.innerHTML = '';
    
    if (tasks.length === 0) {
        container.innerHTML = '<p class="no-data">No tasks yet. Create your first task!</p>';
        return;
    }
    
    // Populate assignee filter
    const assigneeFilter = document.getElementById('task-assignee-filter');
    assigneeFilter.innerHTML = '<option value="all">All Assignees</option>';
    teamMembers.forEach(member => {
        const option = document.createElement('option');
        option.value = member.id;
        option.textContent = member.name;
        assigneeFilter.appendChild(option);
    });
    
    tasks.forEach(task => {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-row';
        
        const project = projects.find(p => p.id === task.projectId);
        const assignee = teamMembers.find(m => m.id === task.assigneeId);
        
        taskElement.innerHTML = `
            <div class="task-title">${task.title}</div>
            <div class="task-project">${project ? project.name : 'Unknown'}</div>
            <div class="task-assignee">${assignee ? assignee.name : 'Unassigned'}</div>
            <div class="task-due">${formatDate(task.dueDate)}</div>
            <div class="task-priority priority-${task.priority}">${task.priority}</div>
        `;
        
        container.appendChild(taskElement);
    });
}

// Render team view
function renderTeam() {
    const container = document.getElementById('team-members-list');
    container.innerHTML = '';
    
    if (teamMembers.length === 0) {
        container.innerHTML = '<p class="no-data">No team members yet. Add your first team member!</p>';
        return;
    }
    
    teamMembers.forEach(member => {
        const memberElement = document.createElement('div');
        memberElement.className = 'member-card';
        
        memberElement.innerHTML = `
            <div class="member-avatar">${member.name.charAt(0)}</div>
            <div class="member-info">
                <h3>${member.name}</h3>
                <div class="member-role">${member.role}</div>
                <div class="member-email">${member.email}</div>
                <div class="member-skills">
                    ${member.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                </div>
            </div>
        `;
        
        container.appendChild(memberElement);
    });
}

// Render analytics view
function renderAnalytics() {
    // Initialize charts
    initCharts();
}

// Initialize charts
function initCharts() {
    // Task completion chart
    const completionCtx = document.getElementById('completion-chart').getContext('2d');
    new Chart(completionCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Completed Tasks',
                data: [12, 19, 3, 5, 2, 3],
                borderColor: '#2ecc71',
                backgroundColor: 'rgba(46, 204, 113, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Created Tasks',
                data: [8, 15, 10, 12, 8, 5],
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            }
        }
    });
    
    // Project progress chart
    const progressCtx = document.getElementById('progress-chart').getContext('2d');
    new Chart(progressCtx, {
        type: 'bar',
        data: {
            labels: projects.slice(0, 5).map(p => p.name),
            datasets: [{
                label: 'Progress %',
                data: projects.slice(0, 5).map(project => {
                    const projectTasks = tasks.filter(task => task.projectId === project.id);
                    const completedTasks = projectTasks.filter(task => task.status === 'completed').length;
                    return projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;
                }),
                backgroundColor: '#9b59b6'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
    
    // Team performance chart
    const performanceCtx = document.getElementById('performance-chart').getContext('2d');
    new Chart(performanceCtx, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'In Progress', 'Pending Review', 'To Do'],
            datasets: [{
                data: [
                    tasks.filter(t => t.status === 'completed').length,
                    tasks.filter(t => t.status === 'in-progress').length,
                    tasks.filter(t => t.status === 'review').length,
                    tasks.filter(t => t.status === 'todo').length
                ],
                backgroundColor: [
                    '#2ecc71',
                    '#3498db',
                    '#f39c12',
                    '#bdc3c7'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Render calendar view
function renderCalendar() {
    const container = document.getElementById('calendar-grid');
    container.innerHTML = '';
    
    // Add day headers
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day-header';
        dayElement.textContent = day;
        container.appendChild(dayElement);
    });
    
    // Get current month
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    
    // Update month display
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('current-month').textContent = `${monthNames[month]} ${year}`;
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Add empty cells for days before the first day
    for (let i = 0; i < firstDay; i++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.innerHTML = `<div class="calendar-day-number">${new Date(year, month, 0 - i).getDate()}</div>`;
        container.appendChild(dayElement);
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.innerHTML = `<div class="calendar-day-number">${day}</div>`;
        
        // Add events for this day
        const eventsContainer = document.createElement('div');
        eventsContainer.className = 'calendar-day-events';
        
        // Filter tasks for this day
        const dayTasks = tasks.filter(task => {
            const taskDate = new Date(task.dueDate);
            return taskDate.getDate() === day && 
                   taskDate.getMonth() === month && 
                   taskDate.getFullYear() === year;
        });
        
        // Add up to 3 events
        dayTasks.slice(0, 3).forEach(task => {
            const eventElement = document.createElement('div');
            eventElement.className = 'calendar-event';
            eventElement.textContent = task.title;
            eventsContainer.appendChild(eventElement);
        });
        
        if (dayTasks.length > 3) {
            const moreElement = document.createElement('div');
            moreElement.className = 'calendar-event';
            moreElement.textContent = `+${dayTasks.length - 3} more`;
            eventsContainer.appendChild(moreElement);
        }
        
        dayElement.appendChild(eventsContainer);
        container.appendChild(dayElement);
    }
}

// Modal functions
function openProjectModal() {
    document.getElementById('project-modal-title').textContent = 'Create New Project';
    projectForm.reset();
    projectModal.classList.add('show');
}

function openTaskModal() {
    // Populate project dropdown
    const projectSelect = document.getElementById('task-project');
    projectSelect.innerHTML = '';
    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });
    
    // Populate assignee dropdown
    const assigneeSelect = document.getElementById('task-assignee');
    assigneeSelect.innerHTML = '';
    teamMembers.forEach(member => {
        const option = document.createElement('option');
        option.value = member.id;
        option.textContent = member.name;
        assigneeSelect.appendChild(option);
    });
    
    document.getElementById('task-modal-title').textContent = 'Add New Task';
    taskForm.reset();
    taskModal.classList.add('show');
}

function openMemberModal() {
    document.getElementById('member-modal-title').textContent = 'Add Team Member';
    memberForm.reset();
    memberModal.classList.add('show');
}

// Form handlers
function handleProjectSubmit(e) {
    e.preventDefault();
    
    const project = {
        id: Date.now(),
        name: document.getElementById('project-name').value,
        description: document.getElementById('project-description').value,
        startDate: document.getElementById('project-start-date').value,
        endDate: document.getElementById('project-end-date').value,
        teamMembers: Array.from(document.getElementById('project-team').selectedOptions).map(option => option.value)
    };
    
    projects.push(project);
    saveData();
    renderView(currentView);
    projectModal.classList.remove('show');
}

function handleTaskSubmit(e) {
    e.preventDefault();
    
    const task = {
        id: Date.now(),
        title: document.getElementById('task-title').value,
        description: document.getElementById('task-description').value,
        projectId: parseInt(document.getElementById('task-project').value),
        priority: document.getElementById('task-priority').value,
        assigneeId: parseInt(document.getElementById('task-assignee').value),
        dueDate: document.getElementById('task-due-date').value,
        estimatedHours: parseInt(document.getElementById('task-estimated-hours').value) || 1,
        status: 'todo'
    };
    
    tasks.push(task);
    saveData();
    renderView(currentView);
    taskModal.classList.remove('show');
}

function handleMemberSubmit(e) {
    e.preventDefault();
    
    const skills = document.getElementById('member-skills').value
        .split(',')
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);
    
    const member = {
        id: Date.now(),
        name: document.getElementById('member-name').value,
        email: document.getElementById('member-email').value,
        role: document.getElementById('member-role').value,
        skills: skills
    };
    
    teamMembers.push(member);
    saveData();
    renderView(currentView);
    memberModal.classList.remove('show');
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });
}

// Data persistence
function loadData() {
    const savedProjects = localStorage.getItem('pmProjects');
    const savedTasks = localStorage.getItem('pmTasks');
    const savedMembers = localStorage.getItem('pmTeamMembers');
    
    if (savedProjects) {
        projects = JSON.parse(savedProjects);
    } else {
        // Add sample data
        projects = [
            {
                id: 1,
                name: "Website Redesign",
                description: "Complete redesign of company website",
                startDate: "2023-01-01",
                endDate: "2023-03-31",
                teamMembers: [1, 2, 3]
            },
            {
                id: 2,
                name: "Mobile App Development",
                description: "Development of iOS and Android app",
                startDate: "2023-02-01",
                endDate: "2023-06-30",
                teamMembers: [1, 3, 4]
            }
        ];
    }
    
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    } else {
        // Add sample tasks
        tasks = [
            {
                id: 1,
                title: "Create wireframes",
                description: "Design initial wireframes for homepage",
                projectId: 1,
                priority: "high",
                assigneeId: 1,
                dueDate: "2023-01-15",
                estimatedHours: 8,
                status: "completed"
            },
            {
                id: 2,
                title: "Develop login system",
                description: "Implement user authentication",
                projectId: 2,
                priority: "medium",
                assigneeId: 2,
                dueDate: "2023-02-10",
                estimatedHours: 16,
                status: "in-progress"
            },
            {
                id: 3,
                title: "Design UI components",
                description: "Create reusable UI components",
                projectId: 1,
                priority: "medium",
                assigneeId: 3,
                dueDate: "2023-01-30",
                estimatedHours: 12,
                status: "todo"
            }
        ];
    }
    
    if (savedMembers) {
        teamMembers = JSON.parse(savedMembers);
    } else {
        // Add sample team members
        teamMembers = [
            {
                id: 1,
                name: "Belaid Amine",
                email: "belaid@example.com",
                role: "Developer",
                skills: ["JavaScript", "React", "Node.js"]
            },
            {
                id: 2,
                name: "Sarah Johnson",
                email: "sarah@example.com",
                role: "Designer",
                skills: ["UI/UX", "Figma", "Photoshop"]
            },
            {
                id: 3,
                name: "Mike Chen",
                email: "mike@example.com",
                role: "Developer",
                skills: ["Python", "Django", "PostgreSQL"]
            },
            {
                id: 4,
                name: "Emma Wilson",
                email: "emma@example.com",
                role: "Product Owner",
                skills: ["Agile", "Scrum", "Product Management"]
            }
        ];
    }
}

function saveData() {
    localStorage.setItem('pmProjects', JSON.stringify(projects));
    localStorage.setItem('pmTasks', JSON.stringify(tasks));
    localStorage.setItem('pmTeamMembers', JSON.stringify(teamMembers));
}

// Add some utility functions for demo purposes
function addSampleData() {
    // Add more sample projects, tasks, and team members
    const newProjects = [
        {
            id: 3,
            name: "Marketing Campaign",
            description: "Q1 marketing campaign for new product",
            startDate: "2023-03-01",
            endDate: "2023-04-30",
            teamMembers: [2, 4]
        },
        {
            id: 4,
            name: "API Integration",
            description: "Integrate third-party APIs",
            startDate: "2023-04-01",
            endDate: "2023-05-31",
            teamMembers: [1, 3]
        }
    ];
    
    const newTasks = [
        {
            id: 4,
            title: "Create marketing materials",
            description: "Design brochures and social media content",
            projectId: 3,
            priority: "high",
            assigneeId: 2,
            dueDate: "2023-03-15",
            estimatedHours: 20,
            status: "todo"
        },
        {
            id: 5,
            title: "Set up analytics",
            description: "Implement Google Analytics and conversion tracking",
            projectId: 3,
            priority: "medium",
            assigneeId: 4,
            dueDate: "2023-03-20",
            estimatedHours: 10,
            status: "todo"
        }
    ];
    
    projects = [...projects, ...newProjects];
    tasks = [...tasks, ...newTasks];
    saveData();
    renderView(currentView);
}