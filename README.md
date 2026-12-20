# Daily Tasks — Web Programming Project

**Scenario C: Task Manager (To-Do App)**  
Built using HTML5, CSS3 and vanilla JavaScript. No frameworks or external libraries are used.

## Files
- `index.html` — page structure and controls
- `style.css` — layout, colours, responsive styles and dark theme
- `script.js` — task logic, DOM events, localStorage and interactions
- `quotes.json` — local data used for the quote of the day

## Run the project
1. Open the project folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.
4. The page should open in your browser. Keep the local server running while testing.

The quote feature uses `fetch("quotes.json")`, so use Live Server rather than opening the HTML file directly with a `file://` address.

## Features
1. App layout
2. Add task
3. Task objects stored in an array
4. Mark task as done
5. Delete task
6. Edit task (double-click its text or use the edit button; Enter saves)
7. Save tasks using localStorage
8. Task counter
9. All / Active / Completed filters
10. Clear completed tasks
11. Low / Medium / High priority
12. Due dates and overdue indicator
13. Search tasks
14. Sort by manual order, newest, name, due date or priority
15. Drag and drop to reorder
16. Completion progress bar
17. Live clock and greeting
18. Quote loaded from quotes.json using fetch
19. Dark / light theme saved in localStorage
20. Responsive layout and accessible button labels / keyboard focus

## Notes
Tasks and theme are stored in this browser's localStorage. They will remain after a refresh in the same browser, but they are not synced to another device.
