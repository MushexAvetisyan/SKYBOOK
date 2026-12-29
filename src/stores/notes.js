import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getDatabase } from '../db/database'

export const useNotesStore = defineStore('notes', () => {
    const notes = ref([])
    const loading = ref(false)

    const totalNotes = computed(() => notes.value.length)

    const favoriteNotes = computed(() =>
        notes.value.filter(note => note.favorite)
    )

    const categories = computed(() =>
        [...new Set(notes.value.map(note => note.category).filter(Boolean))]
            .sort()
    )

    async function initialize() {
        loading.value = true

        try {
            const db = await getDatabase()
            notes.value = await db.getAll('notes')

            notes.value.sort(
                (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
            )
        } finally {
            loading.value = false
        }
    }

    async function addNote(data) {
        const now = new Date().toISOString()

        const note = {
            ...data,
            id: crypto.randomUUID(),
            favorite: Boolean(data.favorite),
            tags: Array.isArray(data.tags) ? data.tags : [],
            createdAt: now,
            updatedAt: now
        }

        const db = await getDatabase()
        await db.put('notes', note)

        notes.value.unshift(note)
        return note
    }

    async function updateNote(id, data) {
        const existing = notes.value.find(note => note.id === id)
        if (!existing) return

        const updated = {
            ...existing,
            ...data,
            id,
            tags: Array.isArray(data.tags) ? data.tags : existing.tags,
            updatedAt: new Date().toISOString()
        }

        const db = await getDatabase()
        await db.put('notes', updated)

        notes.value = notes.value.map(note =>
            note.id === id ? updated : note
        )

        notes.value.sort(
            (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        )
    }

    async function deleteNote(id) {
        const db = await getDatabase()
        await db.delete('notes', id)

        notes.value = notes.value.filter(note => note.id !== id)
    }

    async function toggleFavorite(id) {
        const note = notes.value.find(item => item.id === id)

        if (!note) return

        await updateNote(id, {
            favorite: !note.favorite
        })
    }

    return {
        notes,
        loading,
        totalNotes,
        favoriteNotes,
        categories,
        initialize,
        addNote,
        updateNote,
        deleteNote,
        toggleFavorite
    }
})