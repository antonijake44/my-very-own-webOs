CraftOS

A web-based operating system with a Minecraft-inspired theme, built with plain HTML, CSS, and JavaScript (no frameworks or build dependencies).

Live Demo

https://antonijake44.github.io/my-very-own-webOs/

Features
Real window manager: draggable and resizable windows, with minimize/maximize/close controls, focus handling (z-index), and independent state per app.
Inventory-style hotbar: instead of a traditional taskbar, open apps appear as inventory slots, with the active slot highlighted the same way the game highlights a selected hotbar item.
Start menu shaped like a 3x3 crafting table grid, used to launch applications.
Six functional applications:
File Explorer (simulated, persistent file system: create folders, create/edit text files)
Notepad (persistent)
Calculator
Terminal with custom commands (help, echo, time, date, say, sound on/off, etc.)
16x16 pixel art editor with a color palette, persistent
Settings (sound on/off, day/night mode, world reset)
Real-time synthesized 8-bit sound effects using the Web Audio API (clicks, window open/close, block placement, error) — no audio samples from the original game are used.
Persistent storage across sessions for notes, files, and the pixel art canvas.
Day/night mode with an animated sky (clouds / stars).
Custom pixel art icons for each application.
Detailed Functionality
Desktop and Window System
Drag windows: click and hold the title bar, then move the mouse.
Resize: drag from the bottom-right corner of any window.
Minimize / Maximize / Close: buttons in the top-right corner of each window.
Window focus: clicking a window brings it to the front (z-index) and highlights it in the hotbar.
Hotbar: shows one slot per open app; click to focus/minimize the corresponding window.
Start menu (crafting table): clicking the center hotbar slot opens a 3x3 grid with shortcuts to all six apps.
Day/night mode: changes the desktop background (daytime sky with clouds, nighttime sky with stars); controlled from Settings.
File Explorer
Browse a simulated file system (folders and text files).
Create folder and create file with a custom name.
Double-clicking a file opens it in a pop-up text editor.
Back button to move up one level in the folder hierarchy.
Everything is saved automatically and persists across sessions using the browser's storage layer.
Notepad
Free-form text area for writing notes.
Save button that persists the content and shows a visual confirmation ("Saved").
Content is automatically restored the next time the app is opened.
Calculator
Basic operations: addition, subtraction, multiplication, division.
C button to clear the current operation.
Error handling (e.g., division by zero) displays "Error" on screen.
Terminal (Command Block)

Available commands:

Command	Function
help	Lists all available commands
echo <text>	Repeats the given text
time	Shows the current time
date	Shows the current date
clear	Clears the terminal screen
whoami	Shows the current user (Steve)
sound on / sound off	Enables or disables sound effects
say <text>	Displays the text with an announcement icon
