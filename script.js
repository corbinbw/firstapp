class CalendarApp {
    constructor() {
        this.calendars = [];
        this.events = [];
        this.currentDate = new Date();
        this.selectedCalendars = new Set();

        this.init();
        this.loadData();
        this.createDefaultCalendar();
        this.render();
    }

    init() {
        this.bindEvents();
    }

    bindEvents() {
        // Navigation
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.render();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.render();
        });

        // Today button
        document.getElementById('todayBtn').addEventListener('click', () => {
            const today = new Date();
            this.currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            this.render();
        });

        // Modal controls
        document.getElementById('addCalendarBtn').addEventListener('click', () => {
            this.showModal('calendarModal');
        });

        document.getElementById('addEventBtn').addEventListener('click', () => {
            this.updateEventCalendarSelect();
            this.showModal('eventModal');
        });

        // Close modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                this.hideModal(e.target.closest('.modal').id);
            });
        });

        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });

        // Forms
        document.getElementById('calendarForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createCalendar();
        });

        document.getElementById('eventForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createEvent();
        });
    }

    createDefaultCalendar() {
        if (this.calendars.length === 0) {
            this.calendars.push({
                id: this.generateId(),
                name: 'Personal',
                color: '#3498db',
                visible: true
            });
            this.selectedCalendars.add(this.calendars[0].id);
        }
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substring(2);
    }

    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    hideModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
        // Reset forms
        const form = document.querySelector(`#${modalId} form`);
        if (form) form.reset();
    }

    createCalendar() {
        const name = document.getElementById('calendarName').value.trim();
        const color = document.getElementById('calendarColor').value;

        if (name) {
            const calendar = {
                id: this.generateId(),
                name: name,
                color: color,
                visible: true
            };

            this.calendars.push(calendar);
            this.selectedCalendars.add(calendar.id);
            this.saveData();
            this.renderCalendarList();
            this.hideModal('calendarModal');
        }
    }

    createEvent() {
        const title = document.getElementById('eventTitle').value.trim();
        const date = document.getElementById('eventDate').value;
        const time = document.getElementById('eventTime').value;
        const calendarId = document.getElementById('eventCalendar').value;
        const description = document.getElementById('eventDescription').value.trim();

        if (title && date && calendarId) {
            const event = {
                id: this.generateId(),
                title: title,
                date: date,
                time: time,
                calendarId: calendarId,
                description: description
            };

            this.events.push(event);
            this.saveData();
            this.renderCalendar();
            this.hideModal('eventModal');
        }
    }

    updateEventCalendarSelect() {
        const select = document.getElementById('eventCalendar');
        select.innerHTML = '<option value="">Select Calendar</option>';

        this.calendars.forEach(calendar => {
            const option = document.createElement('option');
            option.value = calendar.id;
            option.textContent = calendar.name;
            select.appendChild(option);
        });
    }

    toggleCalendar(calendarId) {
        if (this.selectedCalendars.has(calendarId)) {
            this.selectedCalendars.delete(calendarId);
        } else {
            this.selectedCalendars.add(calendarId);
        }
        this.renderCalendar();
    }

    render() {
        this.renderCalendarList();
        this.renderCalendar();
    }

    renderCalendarList() {
        const container = document.getElementById('calendarList');
        container.innerHTML = '';

        this.calendars.forEach(calendar => {
            const item = document.createElement('div');
            item.className = 'calendar-item';
            item.innerHTML = `
                <div class="calendar-color" style="background-color: ${calendar.color}"></div>
                <span class="calendar-name">${calendar.name}</span>
                <button class="delete-calendar-btn" title="Delete Calendar">×</button>
            `;

            const nameSpan = item.querySelector('.calendar-name');
            nameSpan.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleCalendar(calendar.id);
                item.style.opacity = this.selectedCalendars.has(calendar.id) ? '1' : '0.5';
            });

            const deleteBtn = item.querySelector('.delete-calendar-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm(`Delete calendar "${calendar.name}" and all its events?`)) {
                    this.deleteCalendar(calendar.id);
                }
            });

            item.style.opacity = this.selectedCalendars.has(calendar.id) ? '1' : '0.5';
            container.appendChild(item);
        });
    }

    renderCalendar() {
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        // Update month display
        document.getElementById('currentMonth').textContent =
            `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;

        // Create calendar grid
        const grid = document.getElementById('calendarGrid');
        grid.innerHTML = '';

        // Create day headers
        const daysContainer = document.createElement('div');
        daysContainer.className = 'calendar-days';

        dayNames.forEach(day => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'day-header';
            dayHeader.textContent = day;
            daysContainer.appendChild(dayHeader);
        });

        // Calculate calendar days
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const today = new Date();
        const todayStr = this.formatDate(today);

        // Generate 42 days (6 weeks)
        for (let i = 0; i < 42; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);

            const dayCell = document.createElement('div');
            dayCell.className = 'day-cell';

            const isCurrentMonth = date.getMonth() === month;
            const dateStr = this.formatDate(date);

            if (!isCurrentMonth) {
                dayCell.classList.add('other-month');
            }

            if (dateStr === todayStr) {
                dayCell.classList.add('today');
            }

            dayCell.innerHTML = `<div class="day-number">${date.getDate()}</div>`;

            // Add events for this day
            const dayEvents = this.getEventsForDate(dateStr);
            dayEvents.forEach(event => {
                const calendar = this.calendars.find(c => c.id === event.calendarId);
                if (calendar && this.selectedCalendars.has(calendar.id)) {
                    const eventElement = document.createElement('div');
                    eventElement.className = 'event';
                    eventElement.style.backgroundColor = calendar.color;
                    eventElement.innerHTML = `
                        <span class="event-title">${event.title}</span>
                        <button class="delete-event-btn" title="Delete Event">×</button>
                    `;
                    eventElement.title = `${event.title}\n${event.time ? event.time : 'All day'}\n${event.description || ''}`;

                    // Add click to delete
                    const deleteBtn = eventElement.querySelector('.delete-event-btn');
                    deleteBtn.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (confirm(`Delete event "${event.title}"?`)) {
                            this.deleteEvent(event.id);
                        }
                    });

                    // Also keep right-click to delete as backup
                    eventElement.addEventListener('contextmenu', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (confirm(`Delete event "${event.title}"?`)) {
                            this.deleteEvent(event.id);
                        }
                    });

                    dayCell.appendChild(eventElement);
                }
            });

            // Add click handler for adding events
            dayCell.addEventListener('click', () => {
                document.getElementById('eventDate').value = dateStr;
                this.updateEventCalendarSelect();
                this.showModal('eventModal');
            });

            daysContainer.appendChild(dayCell);
        }

        grid.appendChild(daysContainer);
    }

    getEventsForDate(dateStr) {
        return this.events.filter(event => event.date === dateStr);
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    saveData() {
        localStorage.setItem('calendarApp_calendars', JSON.stringify(this.calendars));
        localStorage.setItem('calendarApp_events', JSON.stringify(this.events));
    }

    deleteEvent(eventId) {
        this.events = this.events.filter(event => event.id !== eventId);
        this.saveData();
        this.renderCalendar();
    }

    deleteCalendar(calendarId) {
        // Remove calendar
        this.calendars = this.calendars.filter(calendar => calendar.id !== calendarId);

        // Remove all events from this calendar
        this.events = this.events.filter(event => event.calendarId !== calendarId);

        // Remove from selected calendars
        this.selectedCalendars.delete(calendarId);

        // If no calendars left, create default
        if (this.calendars.length === 0) {
            this.createDefaultCalendar();
        }

        this.saveData();
        this.render();
    }

    loadData() {
        try {
            const calendarsData = localStorage.getItem('calendarApp_calendars');
            const eventsData = localStorage.getItem('calendarApp_events');

            if (calendarsData) {
                this.calendars = JSON.parse(calendarsData);
                this.calendars.forEach(calendar => {
                    this.selectedCalendars.add(calendar.id);
                });
            }

            if (eventsData) {
                this.events = JSON.parse(eventsData);
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CalendarApp();
});