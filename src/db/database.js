import { openDB } from 'idb'

const DB_NAME = 'skybook-database'
const DB_VERSION = 1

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
            }
        })
    }

    return databasePromise
}