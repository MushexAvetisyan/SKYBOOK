import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getDatabase } from '../db/database'

const initialTerms = [
    {
        id: 'term-1',
        english: 'Cabin Crew',
        russian: 'Бортпроводники',
        definitionEn: 'Crew members responsible for passenger safety and service inside an aircraft cabin.',
        definitionRu: 'Члены экипажа, отвечающие за безопасность пассажиров и обслуживание в салоне воздушного судна.',
        exampleEn: 'The cabin crew welcomed passengers on board.',
        exampleRu: 'Бортпроводники поприветствовали пассажиров на борту.',
        category: 'Crew',
        tags: ['crew', 'cabin', 'personnel'],
        favorite: true
    },
    {
        id: 'term-2',
        english: 'Boarding Pass',
        russian: 'Посадочный талон',
        definitionEn: 'A document that allows a passenger to board an aircraft.',
        definitionRu: 'Документ, который даёт пассажиру право пройти на посадку в воздушное судно.',
        exampleEn: 'Please present your boarding pass at the gate.',
        exampleRu: 'Пожалуйста, предъявите посадочный талон у выхода на посадку.',
        category: 'Passenger Service',
        tags: ['passenger', 'airport', 'boarding'],
        favorite: false
    },
    {
        id: 'term-3',
        english: 'Cabin Baggage',
        russian: 'Ручная кладь',
        definitionEn: 'Baggage that a passenger is permitted to carry into the aircraft cabin.',
        definitionRu: 'Багаж, который пассажир может взять с собой в салон самолёта.',
        exampleEn: 'Please place your cabin baggage in the overhead compartment.',
        exampleRu: 'Пожалуйста, разместите ручную кладь на багажной полке.',
        category: 'Passenger Service',
        tags: ['baggage', 'cabin', 'passenger'],
        favorite: false
    },
    {
        id: 'term-4',
        english: 'Emergency Exit',
        russian: 'Аварийный выход',
        definitionEn: 'An exit designed to be used in an emergency.',
        definitionRu: 'Выход, предназначенный для использования в аварийной ситуации.',
        exampleEn: 'The emergency exit must remain unobstructed.',
        exampleRu: 'Доступ к аварийному выходу должен оставаться свободным.',
        category: 'Safety',
        tags: ['safety', 'emergency', 'exit'],
        favorite: true
    },
    {
        id: 'term-5',
        english: 'Safety Demonstration',
        russian: 'Демонстрация правил безопасности',
        definitionEn: 'A briefing that explains important aircraft safety information to passengers.',
        definitionRu: 'Инструктаж, во время которого пассажирам объясняют важную информацию по безопасности на борту.',
        exampleEn: 'Passengers should pay attention to the safety demonstration.',
        exampleRu: 'Пассажирам следует внимательно смотреть демонстрацию правил безопасности.',
        category: 'Safety',
        tags: ['safety', 'briefing', 'passengers'],
        favorite: false
    },
    {
        id: 'term-6',
        english: 'Turbulence',
        russian: 'Турбулентность',
        definitionEn: 'Irregular movement of air that can cause an aircraft to move unevenly.',
        definitionRu: 'Нерегулярные движения воздушных потоков, которые могут вызывать колебания воздушного судна.',
        exampleEn: 'The aircraft experienced light turbulence.',
        exampleRu: 'Самолёт попал в зону слабой турбулентности.',
        category: 'Flight Operations',
        tags: ['flight', 'weather', 'aircraft'],
        favorite: false
    },
    {
        id: 'term-7',
        english: 'Galley',
        russian: 'Бортовая кухня',
        definitionEn: 'The area of an aircraft where food and beverages are stored and prepared.',
        definitionRu: 'Зона на борту воздушного судна, где хранятся и подготавливаются еда и напитки.',
        exampleEn: 'The cabin crew prepared the trolley in the galley.',
        exampleRu: 'Бортпроводники подготовили тележку в бортовой кухне.',
        category: 'Aircraft',
        tags: ['aircraft', 'service', 'cabin'],
        favorite: false
    },
    {
        id: 'term-8',
        english: 'Seat Belt',
        russian: 'Ремень безопасности',
        definitionEn: 'A safety belt that secures a passenger in their seat.',
        definitionRu: 'Ремень, который фиксирует пассажира в кресле для обеспечения безопасности.',
        exampleEn: 'Please fasten your seat belt.',
        exampleRu: 'Пожалуйста, пристегните ремень безопасности.',
        category: 'Safety',
        tags: ['safety', 'passenger', 'seat'],
        favorite: false
    },
    {
        id: 'term-9',
        english: 'Lavatory',
        russian: 'Туалетная комната',
        definitionEn: 'A toilet facility located inside an aircraft.',
        definitionRu: 'Санитарная комната, расположенная на борту воздушного судна.',
        exampleEn: 'The lavatory is located at the rear of the cabin.',
        exampleRu: 'Туалетная комната находится в задней части салона.',
        category: 'Aircraft',
        tags: ['aircraft', 'cabin', 'facilities'],
        favorite: false
    },
    {
        id: 'term-10',
        english: 'Flight Attendant',
        russian: 'Бортпроводник',
        definitionEn: 'A crew member trained to perform duties related to passenger safety and cabin service.',
        definitionRu: 'Член экипажа, прошедший подготовку для выполнения обязанностей по обеспечению безопасности пассажиров и обслуживанию салона.',
        exampleEn: 'The flight attendant assisted the passenger.',
        exampleRu: 'Бортпроводник помог пассажиру.',
        category: 'Crew',
        tags: ['crew', 'personnel', 'cabin'],
        favorite: false
    }
]

export const useTerminologyStore = defineStore('terminology', () => {
    const terms = ref([])
    const loading = ref(false)
    const initialized = ref(false)

    const totalTerms = computed(() => terms.value.length)

    const favoriteTerms = computed(() =>
        terms.value.filter(term => term.favorite)
    )

    const categories = computed(() =>
        [...new Set(terms.value.map(term => term.category).filter(Boolean))]
            .sort()
    )

    async function initialize() {
        if (initialized.value) return

        loading.value = true

        try {
            const db = await getDatabase()
            let savedTerms = await db.getAll('terms')

            if (savedTerms.length === 0) {
                const transaction = db.transaction('terms', 'readwrite')

                for (const term of initialTerms) {
                    transaction.store.put(term)
                }

                await transaction.done
                savedTerms = initialTerms
            }

            terms.value = savedTerms
            initialized.value = true
        } finally {
            loading.value = false
        }
    }

    async function addTerm(data) {
        const term = {
            ...data,
            id: crypto.randomUUID(),
            favorite: Boolean(data.favorite),
            tags: Array.isArray(data.tags) ? data.tags : []
        }

        const db = await getDatabase()
        await db.put('terms', term)

        terms.value.unshift(term)
        return term
    }

    async function updateTerm(id, data) {
        const existing = terms.value.find(term => term.id === id)
        if (!existing) return

        const updated = {
            ...existing,
            ...data,
            id,
            tags: Array.isArray(data.tags) ? data.tags : existing.tags
        }

        const db = await getDatabase()
        await db.put('terms', updated)

        terms.value = terms.value.map(term =>
            term.id === id ? updated : term
        )
    }

    async function deleteTerm(id) {
        const db = await getDatabase()
        await db.delete('terms', id)

        terms.value = terms.value.filter(term => term.id !== id)
    }

    async function toggleFavorite(id) {
        const term = terms.value.find(item => item.id === id)
        if (!term) return

        await updateTerm(id, {
            ...term,
            favorite: !term.favorite
        })
    }

    return {
        terms,
        loading,
        initialized,
        totalTerms,
        favoriteTerms,
        categories,
        initialize,
        addTerm,
        updateTerm,
        deleteTerm,
        toggleFavorite
    }
})