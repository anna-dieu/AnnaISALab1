// Disclosure: This code uses ChatGPT for assistance.

// This script implements a simple note-taking app using localStorage and OOP (class Note).
// It supports adding, editing, and removing notes on writer.html, and reading notes on reader.html.
// All user-facing strings are loaded from lang/messages/en/user.js.

// Note class: represents a single note with content
class Note {
    constructor(content = "") {
        this.content = content;
    }
}

// Key for storing notes array in localStorage
const NOTES_KEY = "notesArray";

// Save notes to localStorage (convert Note objects to plain objects)
function saveNotes(notes) {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes.map(note => ({ content: note.content }))));
}

// Load notes from localStorage and return as array of Note instances
function loadNotes() {
    const notesJSON = localStorage.getItem(NOTES_KEY);
    if (!notesJSON) return [];
    try {
        const arr = JSON.parse(notesJSON);
        // Convert each plain object to a Note instance
        return Array.isArray(arr) ? arr.map(obj => new Note(obj.content)) : [];
    } catch {
        return [];
    }
}

// Writer page logic: handles adding, editing, and removing notes
if (document.title.toLowerCase().includes("writer")) {
    // Get DOM elements
    const notesContainer = document.getElementById("notesContainer");
    const addBtn = document.getElementById("addBtn");
    const saveTime = document.getElementById("saveTime");
    const backBtn = document.getElementById("backBtn");

    // Set button labels from messages
    addBtn.textContent = messages.add;
    backBtn.textContent = messages.goHome;

    // Style the add button
    addBtn.style.backgroundColor = "#6cb33f";
    addBtn.style.color = "white";

    // Render all notes as textareas with remove buttons
    function renderNotes() {
        notesContainer.innerHTML = "";
        const notes = loadNotes();
        notes.forEach((note, idx) => {
            // Create a row for each note
            const rowDiv = document.createElement("div");
            rowDiv.className = "note-row";

            // Create textarea for note content
            const noteBox = document.createElement("textarea");
            noteBox.value = note.content;
            noteBox.rows = 3;
            noteBox.cols = 35;
            noteBox.className = "note-box";
            // Update note content on input
            noteBox.oninput = function() {
                notes[idx].content = noteBox.value;
                saveNotes(notes);
            };

            // Create remove button for each note
            const removeBtn = document.createElement("button");
            removeBtn.textContent = messages.remove;
            removeBtn.className = "remove-btn";
            // Remove note on click
            removeBtn.onclick = function() {
                notes.splice(idx, 1);
                saveNotes(notes);
                renderNotes();
            };

            rowDiv.appendChild(noteBox);
            rowDiv.appendChild(removeBtn);
            notesContainer.appendChild(rowDiv);
        });
    }

    // Add new note when add button is clicked
    addBtn.onclick = function() {
        const notes = loadNotes();
        notes.push(new Note(""));
        saveNotes(notes);
        renderNotes();
    };

    // Save notes every 2 seconds and update save time
    setInterval(() => {
        // Save current notes (in case of any changes)
        const notes = loadNotes();
        saveNotes(notes);
        saveTime.textContent = `${messages.storedNote}: ${new Date().toLocaleTimeString()}`;
    }, 2000);

    // Initial render
    renderNotes();
    saveTime.textContent = `${messages.storedNote}: ${new Date().toLocaleTimeString()}`;
}

// Reader page logic: displays notes in read-only mode
if (document.title.toLowerCase().includes("reader")) {
    // Get DOM elements
    const notesContainer = document.getElementById("notesContainer");
    const loadTime = document.getElementById("loadTime");
    const backBtn = document.getElementById("backBtn");
    backBtn.textContent = messages.goHome;

    // Render notes as read-only blocks
    function renderNotes() {
        notesContainer.innerHTML = "";
        const notes = loadNotes();
        if (notes.length === 0) {
            notesContainer.textContent = messages.noNotes;
            return;
        }
        notes.forEach(note => {
            // Create a div for each note
            const div = document.createElement("div");
            div.className = "note-box";
            div.style.margin = "10px 0";
            div.style.width = "350px";
            div.style.whiteSpace = "pre-wrap";
            div.textContent = note.content;
            notesContainer.appendChild(div);
        });
    }

    // Update notes every 2 seconds and update load time
    setInterval(() => {
        renderNotes();
        loadTime.textContent = `${messages.updatedNote}: ${new Date().toLocaleTimeString()}`;
    }, 2000);

    // Initial render
    renderNotes();
    loadTime.textContent = `${messages.updatedNote}: ${new Date().toLocaleTimeString()}`;
}

