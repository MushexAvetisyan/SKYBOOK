import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getDatabase } from '../db/database'

export const useFlashcardsStore = defineStore('flashcards', () => {
    const progress = ref({})
    const initialized = ref(false)

    async function initialize() {
        if (initialized.value) return

        const db = await getDatabase()
        const records = await db.getAll('studyProgress')

        progress.value = Object.fromEntries(
            records.map(record => [record.termId, record])
        )

        initialized.value = true
    }

    async function review(termId, result) {
        const previous = progress.value[termId] || {
            termId,
            known: 0,
            again: 0,
            reviews: 0,
            lastReviewed: null
        }

        const updated = {
            ...previous,
            known: previous.known + (result === 'known' ? 1 : 0),
            again: previous.again + (result === 'again' ? 1 : 0),
            reviews: previous.reviews + 1,
            lastReviewed: new Date().toISOString()
        }

        const db = await getDatabase()
        await db.put('studyProgress', updated)

        progress.value = {
            ...progress.value,
            [termId]: updated
        }
    }

    function getTermProgress(termId) {
        return progress.value[termId] || {
            known: 0,
            again: 0,
            reviews: 0,
            lastReviewed: null
        }
    }

    function getStatistics(terms) {
        const records = terms.map(term => getTermProgress(term.id))

        return {
            reviewed: records.reduce((sum, item) => sum + item.reviews, 0),
            known: records.reduce((sum, item) => sum + item.known, 0),
            again: records.reduce((sum, item) => sum + item.again, 0),
            studied: records.filter(item => item.reviews > 0).length
        }
    }

    return {
        progress,
        initialized,
        initialize,
        review,
        getTermProgress,
        getStatistics
    }
})