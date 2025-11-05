 document.addEventListener('DOMContentLoaded', function() {
            const calendarContainer = document.getElementById('calendar-container');
            const remindersList = document.getElementById('reminders-list');
            const addReminderBtn = document.getElementById('add-reminder');
            const reminderDateInput = document.getElementById('reminder-date');
            const reminderTitleInput = document.getElementById('reminder-title');
            const reminderDescInput = document.getElementById('reminder-description');
            const reminderPriorityInput = document.getElementById('reminder-priority');
            
            const months = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
            ];
            
            const holidays = {
                1: { 1: "New Year's Day" },
                2: { 14: "Valentine's Day" },
                4: { 1: "April Fools' Day" },
                7: { 4: "Independence Day" },
                10: { 31: "Halloween" },
                11: { 26: "Thanksgiving" },
                12: { 25: "Christmas Day" }
            };
            
            // Load reminders from localStorage
            let reminders = JSON.parse(localStorage.getItem('2026-reminders')) || [];
            
            // Set min and max dates for the date input
            reminderDateInput.min = '2026-01-01';
            reminderDateInput.max = '2026-12-31';
            
            // Generate calendar for each month
            for (let month = 0; month < 12; month++) {
                const monthCard = document.createElement('div');
                monthCard.className = 'month-card';
                
                const monthHeader = document.createElement('div');
                monthHeader.className = 'month-header';
                monthHeader.textContent = months[month];
                
                const table = document.createElement('table');
                table.className = 'calendar';
                
                // Create weekday headers
                const weekdaysRow = document.createElement('tr');
                weekdaysRow.className = 'weekdays';
                const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                
                weekdays.forEach(day => {
                    const th = document.createElement('th');
                    th.textContent = day;
                    weekdaysRow.appendChild(th);
                });
                
                table.appendChild(weekdaysRow);
                
                // Get first day of the month and number of days
                const firstDay = new Date(2026, month, 1).getDay();
                const daysInMonth = new Date(2026, month + 1, 0).getDate();
                
                let date = 1;
                
                // Create calendar rows
                for (let i = 0; i < 6; i++) {
                    const row = document.createElement('tr');
                    
                    for (let j = 0; j < 7; j++) {
                        const cell = document.createElement('td');
                        
                        if (i === 0 && j < firstDay) {
                            // Days from previous month
                            const prevMonthDays = new Date(2026, month, 0).getDate();
                            cell.textContent = prevMonthDays - firstDay + j + 1;
                            cell.className = 'other-month';
                        } else if (date > daysInMonth) {
                            // Days from next month
                            cell.textContent = date - daysInMonth;
                            cell.className = 'other-month';
                            date++;
                        } else {
                            // Current month days
                            cell.textContent = date;
                            cell.dataset.date = `2026-${month + 1}-${date}`;
                            
                            // Check if weekend
                            if (j === 0 || j === 6) {
                                cell.classList.add('weekend');
                            }
                            
                            // Check if holiday
                            if (holidays[month + 1] && holidays[month + 1][date]) {
                                cell.classList.add('holiday');
                                cell.title = holidays[month + 1][date];
                            }
                            
                            // Check if today (for demonstration, we'll highlight the 15th of each month)
                            if (date === 15) {
                                cell.classList.add('today');
                            }
                            
                            // Check if has reminders
                            if (hasReminders(month + 1, date)) {
                                cell.classList.add('has-reminder');
                            }
                            
                            // Add click event to select date
                            cell.addEventListener('click', function() {
                                selectDate(this);
                            });
                            
                            date++;
                        }
                        
                        row.appendChild(cell);
                    }
                    
                    table.appendChild(row);
                    
                    // Stop creating rows if we've displayed all days
                    if (date > daysInMonth) {
                        break;
                    }
                }
                
                monthCard.appendChild(monthHeader);
                monthCard.appendChild(table);
                calendarContainer.appendChild(monthCard);
            }
            
            // Add reminder button event
            addReminderBtn.addEventListener('click', function() {
                addReminder();
            });
            
            // Also allow adding reminder with Enter key
            reminderTitleInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    addReminder();
                }
            });
            
            // Function to check if a date has reminders
            function hasReminders(month, day) {
                const dateString = `2026-${month}-${day}`;
                return reminders.some(reminder => reminder.date === dateString);
            }
            
            // Function to select a date from the calendar
            function selectDate(cell) {
                // Remove selected class from all cells
                document.querySelectorAll('.calendar td').forEach(td => {
                    td.classList.remove('selected-date');
                });
                
                // Add selected class to clicked cell
                cell.classList.add('selected-date');
                
                // Set the date in the reminder form
                if (cell.dataset.date) {
                    reminderDateInput.value = cell.dataset.date;
                }
            }
            
            // Function to add a new reminder
            function addReminder() {
                const date = reminderDateInput.value;
                const title = reminderTitleInput.value.trim();
                const description = reminderDescInput.value.trim();
                const priority = reminderPriorityInput.value;
                
                if (!date) {
                    alert('Please select a date');
                    return;
                }
                
                if (!title) {
                    alert('Please enter a reminder title');
                    return;
                }
                
                const reminder = {
                    id: Date.now(),
                    date: date,
                    title: title,
                    description: description,
                    priority: priority
                };
                
                reminders.push(reminder);
                saveReminders();
                renderReminders();
                
                // Reset form
                reminderTitleInput.value = '';
                reminderDescInput.value = '';
                reminderPriorityInput.value = 'medium';
                
                // Update calendar to show reminder indicator
                updateCalendarIndicators();
            }
            
            // Function to save reminders to localStorage
            function saveReminders() {
                localStorage.setItem('2026-reminders', JSON.stringify(reminders));
            }
            
            // Function to render the reminders list
            function renderReminders() {
                remindersList.innerHTML = '';
                
                if (reminders.length === 0) {
                    remindersList.innerHTML = '<p>No reminders yet. Add one above!</p>';
                    return;
                }
                
                // Sort reminders by date
                reminders.sort((a, b) => new Date(a.date) - new Date(b.date));
                
                reminders.forEach(reminder => {
                    const reminderItem = document.createElement('div');
                    reminderItem.className = 'reminder-item';
                    
                    const date = new Date(reminder.date);
                    const dateString = `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
                    
                    reminderItem.innerHTML = `
                        <div class="reminder-date">${dateString}</div>
                        <div class="reminder-title">${reminder.title}</div>
                        <div class="reminder-description">${reminder.description}</div>
                        <div class="reminder-actions">
                            <button class="delete-btn" data-id="${reminder.id}">Delete</button>
                        </div>
                    `;
                    
                    remindersList.appendChild(reminderItem);
                });
                
                // Add event listeners to delete buttons
                document.querySelectorAll('.delete-btn').forEach(button => {
                    button.addEventListener('click', function() {
                        const id = parseInt(this.dataset.id);
                        deleteReminder(id);
                    });
                });
            }
            
            // Function to delete a reminder
            function deleteReminder(id) {
                reminders = reminders.filter(reminder => reminder.id !== id);
                saveReminders();
                renderReminders();
                updateCalendarIndicators();
            }
            
            // Function to update calendar indicators for reminders
            function updateCalendarIndicators() {
                document.querySelectorAll('.calendar td').forEach(cell => {
                    if (cell.dataset.date) {
                        const dateParts = cell.dataset.date.split('-');
                        const month = parseInt(dateParts[1]);
                        const day = parseInt(dateParts[2]);
                        
                        if (hasReminders(month, day)) {
                            cell.classList.add('has-reminder');
                        } else {
                            cell.classList.remove('has-reminder');
                        }
                    }
                });
            }
            
            // Initial render of reminders
            renderReminders();
        });