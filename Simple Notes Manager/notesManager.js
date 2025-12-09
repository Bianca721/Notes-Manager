
const Storage = (() => {
    const STORAGE_KEY = 'notes-manager-notes';
    
    const saveNotes = (notes) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
            return true;
        } catch (error) {
            console.error('Error saving notes to localStorage:', error);
            return false;
        }
    };
    
    const loadNotes = () => {
        try {
            const notesJson = localStorage.getItem(STORAGE_KEY);
            return notesJson ? JSON.parse(notesJson) : [];
        } catch (error) {
            console.error('Error loading notes from localStorage:', error);
            return [];
        }
    };
    
    return {
        saveNotes,
        loadNotes
    };
})();


const NotesManager = (() => {
    let notes = [];
    
    const addNote = (title, content) => {
        const newNote = {
            id: Date.now(), 
            title: title.trim(),
            content: content.trim(),
            date: new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
        
        notes.push(newNote);
        Storage.saveNotes(notes);
        return newNote;
    };
    
    const deleteNote = (id) => {
        const noteIndex = notes.findIndex(note => note.id === id);
        if (noteIndex !== -1) {
            notes.splice(noteIndex, 1);
            Storage.saveNotes(notes);
            return true;
        }
        return false;
    };
    
    const getAllNotes = () => [...notes];
    
    const loadSavedNotes = () => {
        notes = Storage.loadNotes();
        return notes;
    };
    
    return {
        addNote,
        deleteNote,
        getAllNotes,
        loadSavedNotes
    };
})();


const DomManager = (() => {
    const noteForm = document.getElementById('noteForm');
    const noteTitleInput = document.getElementById('noteTitle');
    const noteContentInput = document.getElementById('noteContent');
    const notesContainer = document.getElementById('notesContainer');
    
    const renderNotes = () => {
        const notes = NotesManager.getAllNotes();
        
        notesContainer.innerHTML = '';
        
        if (notes.length === 0) {
            notesContainer.innerHTML = '<div class="empty-notes">No notes yet. Add your first note above!</div>';
            return;
        }
        
        
        notes.forEach(note => {
            const noteElement = document.createElement('div');
            noteElement.className = 'note';
            noteElement.dataset.id = note.id;
            
            noteElement.innerHTML = `
                <div class="note-title">${escapeHtml(note.title)}</div>
                <div class="note-content">${escapeHtml(note.content)}</div>
                <div class="note-date">Created: ${note.date}</div>
                <button class="delete-btn" aria-label="Delete note">×</button>
            `;
            
            notesContainer.appendChild(noteElement);
        });
    };
    
    
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };
    
    const handleFormSubmit = (event) => {
        event.preventDefault();
        
        const title = noteTitleInput.value;
        const content = noteContentInput.value;
        
        if (!title.trim() || !content.trim()) {
            alert('Please fill in both title and content');
            return;
        }
        
        
        NotesManager.addNote(title, content);
        
        
        noteTitleInput.value = '';
        noteContentInput.value = '';
        
        
        renderNotes();
        
        
        noteTitleInput.focus();
    };
    
    
    const handleDeleteClick = (event) => {
        
        const deleteBtn = event.target.closest('.delete-btn');
        if (!deleteBtn) return;
        
        
        const noteElement = deleteBtn.closest('.note');
        const noteId = parseInt(noteElement.dataset.id);
        
        
        if (confirm('Are you sure you want to delete this note?')) {
            
            const success = NotesManager.deleteNote(noteId);
            
            if (success) {
                
                renderNotes();
            }
        }
    };
    
    const initialize = () => {
        
        NotesManager.loadSavedNotes();
        
        
        renderNotes();
        
        
        noteForm.addEventListener('submit', handleFormSubmit);
        notesContainer.addEventListener('click', handleDeleteClick);
        
        
        document.getElementById('currentYear').textContent = new Date().getFullYear();
    };
    
    return {
        initialize,
        renderNotes
    };
})();


document.addEventListener('DOMContentLoaded', DomManager.initialize);