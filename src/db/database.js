import { openDB } from 'idb'

const DB_NAME = 'skybook-database'
const DB_VERSION = 3

let databasePromise

export function getDatabase() {
    if (!databasePromise) {
        databasePromise = openDB(DB_NAME, DB_VERSION, {
            upgrade(db) {
                if (!db.objectStoreNames.contains('terms')) {
                    const store = db.createObjectStore('terms', {
                        keyPath: 'id'
                    })

                    store.createIndex('category', 'category')
                    store.createIndex('english', 'english')
                }

                if (!db.objectStoreNames.contains('flashcardProgress')) {
                    db.createObjectStore('flashcardProgress', {
                        keyPath: 'termId'
                    })
                }

                if (!db.objectStoreNames.contains('notes')) {
                    const store = db.createObjectStore('notes', {
                        keyPath: 'id'
                    })

                    store.createIndex('category', 'category')
                    store.createIndex('updatedAt', 'updatedAt')
                }
            }
        })
    }

    return databasePromise
}