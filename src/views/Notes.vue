
<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Search, Plus, Star, Pencil, Trash2, X,
  FileText, Languages, BookOpen, Clock
} from 'lucide-vue-next'
import { useNotesStore } from '../stores/notes'

const store = useNotesStore()

const search = ref('')
const category = ref('All')
const favoritesOnly = ref(false)
const modalOpen = ref(false)
const editingId = ref(null)
const selectedNote = ref(null)

const emptyForm = () => ({
  title: '',
  category: 'General',
  contentEn: '',
  contentRu: '',
  tagsText: '',
  favorite: false
})

const form = ref(emptyForm())

const filteredNotes = computed(() => {
  const query = search.value.trim().toLowerCase()

  return store.notes.filter(note => {
    const matchesSearch = !query || [
      note.title,
      note.category,
      note.contentEn,
      note.contentRu,
      ...(note.tags || [])
    ].some(value => String(value).toLowerCase().includes(query))

    const matchesCategory =
        category.value === 'All' || note.category === category.value

    const matchesFavorite =
        !favoritesOnly.value || note.favorite

    return matchesSearch && matchesCategory && matchesFavorite
  })
})

function openCreate() {
  editingId.value = null
  form.value = emptyForm()
  modalOpen.value = true
}

function openEdit(note) {
  editingId.value = note.id

  form.value = {
    title: note.title,
    category: note.category,
    contentEn: note.contentEn,
    contentRu: note.contentRu,
    tagsText: (note.tags || []).join(', '),
    favorite: Boolean(note.favorite)
  }

  // Закрываем окно просмотра перед открытием редактора
  selectedNote.value = null
  modalOpen.value = true
}

async function saveNote() {
  if (!form.value.title.trim()) {
    alert('Please enter a note title.')
    return
  }

  const data = {
    title: form.value.title.trim(),
    category: form.value.category.trim() || 'General',
    contentEn: form.value.contentEn.trim(),
    contentRu: form.value.contentRu.trim(),
    tags: form.value.tagsText
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
    favorite: form.value.favorite
  }

  if (editingId.value) {
    await store.updateNote(editingId.value, data)
  } else {
    await store.addNote(data)
  }

  modalOpen.value = false
  selectedNote.value = null
}

async function removeNote(note) {
  if (!confirm(`Delete "${note.title}"?`)) return

  await store.deleteNote(note.id)
  selectedNote.value = null
}

async function toggleNoteFavorite(note) {
  await store.toggleFavorite(note.id)

  // Обновляем открытую заметку после изменения избранного
  if (selectedNote.value?.id === note.id) {
    selectedNote.value = store.notes.find(
        item => item.id === note.id
    ) || null
  }
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(date))
}

onMounted(() => {
  store.initialize()
})
</script>

<template>
  <div class="notes-page">

    <header class="page-heading">
      <div>
        <div class="eyebrow">
          <BookOpen :size="15" />
          PERSONAL KNOWLEDGE BASE
        </div>

        <h1>My Notes</h1>

        <p>
          Organize your aviation knowledge.
          Твои знания, конспекты и важные записи.
        </p>
      </div>

      <button class="primary-button" @click="openCreate">
        <Plus :size="17" />
        New Note
      </button>
    </header>

    <section class="stats">
      <div class="stat">
        <FileText :size="21" />
        <div>
          <span>Total Notes</span>
          <strong>{{ store.totalNotes }}</strong>
        </div>
      </div>

      <div class="stat">
        <Star :size="21" />
        <div>
          <span>Favorites</span>
          <strong>{{ store.favoriteNotes.length }}</strong>
        </div>
      </div>

      <div class="stat">
        <Languages :size="21" />
        <div>
          <span>Categories</span>
          <strong>{{ store.categories.length }}</strong>
        </div>
      </div>
    </section>

    <section class="toolbar">
      <div class="search">
        <Search :size="18" />
        <input
            v-model="search"
            placeholder="Search notes in English or Russian..."
        />
      </div>

      <select v-model="category">
        <option value="All">All Categories</option>
        <option
            v-for="item in store.categories"
            :key="item"
            :value="item"
        >
          {{ item }}
        </option>
      </select>

      <button
          class="favorite-filter"
          :class="{ active: favoritesOnly }"
          @click="favoritesOnly = !favoritesOnly"
      >
        <Star :size="16" />
        Favorites
      </button>
    </section>

    <div class="section-heading">
      <h2>Your Knowledge</h2>
      <span>{{ filteredNotes.length }} notes</span>
    </div>

    <div v-if="store.loading" class="empty">
      Loading notes...
    </div>

    <div v-else-if="filteredNotes.length" class="notes-grid">
      <article
          v-for="note in filteredNotes"
          :key="note.id"
          class="note-card"
          @click="selectedNote = note"
      >
        <div class="note-top">
          <span class="category">{{ note.category }}</span>

          <div class="actions">
            <button
                :class="{ starred: note.favorite }"
                title="Favorite"
                @click.stop="store.toggleFavorite(note.id)"
            >
              <Star :size="16" />
            </button>

            <button
                title="Edit"
                @click.stop="openEdit(note)"
            >
              <Pencil :size="15" />
            </button>

            <button
                title="Delete"
                class="delete"
                @click.stop="removeNote(note)"
            >
              <Trash2 :size="15" />
            </button>
          </div>
        </div>

        <h3>{{ note.title }}</h3>

        <p class="preview">
          {{ note.contentEn || note.contentRu || 'Empty note' }}
        </p>

        <div class="note-bottom">
          <span>
            <Clock :size="13" />
            {{ formatDate(note.updatedAt) }}
          </span>

          <span>{{ note.tags.length }} tags</span>
        </div>
      </article>
    </div>

    <div v-else class="empty">
      <FileText :size="32" />
      <h3>No notes found</h3>
      <p>Create your first aviation study note.</p>
      <button class="primary-button" @click="openCreate">
        <Plus :size="16" />
        Create Note
      </button>
    </div>

    <!-- Note details -->

    <div
        v-if="selectedNote"
        class="overlay"
    >
      <div class="editor">
        <div class="editor-header">
          <div>
            <span class="eyebrow">NOTE DETAILS</span>
            <h2>{{ selectedNote.title }}</h2>
          </div>

          <button class="close" @click="selectedNote = null">
            <X />
          </button>
          <button
              class="favorite-modal-button"
              :class="{ starred: selectedNote.favorite }"
              type="button"
              :title="selectedNote.favorite ? 'Remove from favorites' : 'Add to favorites'"
              @click="toggleNoteFavorite(selectedNote)"
          >
            <Star :size="19" />
          </button>
        </div>

        <span class="category">{{ selectedNote.category }}</span>

        <div class="detail-section">
          <h3>ENGLISH</h3>
          <p>{{ selectedNote.contentEn || 'No English content.' }}</p>
        </div>

        <div class="detail-section">
          <h3>РУССКИЙ</h3>
          <p>{{ selectedNote.contentRu || 'Нет русского текста.' }}</p>
        </div>

        <div class="tags">
          <span v-for="tag in selectedNote.tags" :key="tag">
            #{{ tag }}
          </span>
        </div>

        <div class="editor-footer">
          <button class="secondary-button" @click="openEdit(selectedNote)">
            <Pencil :size="15" /> Edit
          </button>

          <button class="primary-button" @click="selectedNote = null">
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Create / Edit -->

    <div
        v-if="modalOpen"
        class="overlay"
    >
      <div class="editor">
        <div class="editor-header">
          <div>
            <span class="eyebrow">PERSONAL KNOWLEDGE BASE</span>
            <h2>{{ editingId ? 'Edit Note' : 'Create Note' }}</h2>
          </div>

          <button class="close" @click="modalOpen = false">
            <X />
          </button>
        </div>

        <form @submit.prevent="saveNote">
          <label>
            Note Title *
            <input v-model="form.title" required placeholder="Flight Safety Notes" />
          </label>

          <label>
            Category
            <input v-model="form.category" placeholder="Safety, Training, Aircraft..." />
          </label>

          <label>
            Content — English
            <textarea
                v-model="form.contentEn"
                rows="6"
                placeholder="Write your notes in English..."
            />
          </label>

          <label>
            Содержание — Русский
            <textarea
                v-model="form.contentRu"
                rows="6"
                placeholder="Запиши конспект на русском..."
            />
          </label>

          <label>
            Tags
            <input v-model="form.tagsText" placeholder="aviation, training, safety" />
          </label>

          <label class="check-label">
            <input v-model="form.favorite" type="checkbox" />
            Add to favorites
          </label>

          <div class="editor-footer">
            <button
                type="button"
                class="secondary-button"
                @click="modalOpen = false"
            >
              Cancel
            </button>

            <button type="submit" class="primary-button">
              {{ editingId ? 'Save Changes' : 'Create Note' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<style lang="scss" scoped>
@use '../assets/styles/variables' as *;

.notes-page {
  max-width: 1500px;
  margin: 0 auto;
  padding: 34px;
}

.page-heading,
.section-heading,
.note-top,
.note-bottom,
.editor-header,
.editor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.page-heading {
  margin-bottom: 28px;

  h1 {
    margin: 12px 0 8px;
    font-size: 29px;
  }

  p {
    color: $text-secondary;
    font-size: 13px;
  }
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  color: $accent-light;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.3px;
}

.primary-button,
.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 16px;
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
}

.primary-button {
  color: white;
  background: #238bc7;
  border: 0;

  &:hover {
    background: #35a5e5;
  }
}

.secondary-button {
  color: $text-primary;
  background: $bg-hover;
  border: 1px solid $border;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  margin-bottom: 25px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 18px;
  color: $accent-light;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;

  span {
    display: block;
    margin-bottom: 5px;
    color: $text-secondary;
    font-size: 11px;
  }

  strong {
    color: $text-primary;
    font-size: 22px;
  }
}

.toolbar {
  display: flex;
  gap: 11px;
  margin-bottom: 27px;

  select,
  .favorite-filter {
    height: 44px;
    padding: 0 13px;
    color: $text-primary;
    background: $bg-secondary;
    border: 1px solid $border;
    border-radius: 8px;
    font-size: 11px;
  }

  select {
    min-width: 160px;
  }

  .favorite-filter {
    display: flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;

    &.active {
      color: #edc46d;
      border-color: #8c7040;
    }
  }
}

.search {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 10px;
  padding: 0 13px;
  height: 44px;
  color: $text-secondary;
  background: $bg-secondary;
  border: 1px solid $border;
  border-radius: 8px;

  input {
    width: 100%;
    min-width: 0;
    color: $text-primary;
    background: transparent;
    border: 0;
    outline: 0;
    font-size: 12px;
  }
}

.section-heading {
  margin-bottom: 16px;

  h2 {
    font-size: 17px;
  }

  span {
    color: $text-secondary;
    font-size: 11px;
  }
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
}

.note-card {
  min-width: 0;
  padding: 19px;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;
  cursor: pointer;
  transition: $transition;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(69, 169, 232, .4);
  }

  h3 {
    margin: 19px 0 10px;
    font-size: 16px;
  }
}

.category {
  padding: 5px 9px;
  color: $accent-light;
  background: rgba(69, 169, 232, .1);
  border-radius: 5px;
  font-size: 10px;
}

.actions {
  display: flex;
  gap: 3px;

  button {
    display: grid;
    place-items: center;
    width: 29px;
    height: 29px;
    color: $text-secondary;
    background: transparent;
    border: 0;
    border-radius: 6px;
    cursor: pointer;

    &:hover {
      background: $bg-hover;
      color: white;
    }

    &.starred {
      color: #edc46d;
    }

    &.delete:hover {
      color: #ff7373;
    }
  }
}

.preview {
  display: -webkit-box;
  overflow: hidden;
  min-height: 65px;
  color: $text-secondary;
  font-size: 12px;
  line-height: 1.6;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.note-bottom {
  padding-top: 14px;
  margin-top: 14px;
  border-top: 1px solid $border;

  span {
    display: flex;
    align-items: center;
    gap: 5px;
    color: $text-muted;
    font-size: 10px;
  }
}

.empty {
  padding: 55px 20px;
  text-align: center;
  color: $text-secondary;
  background: $bg-card;
  border: 1px dashed $border;
  border-radius: $radius-md;

  h3 {
    margin: 12px 0 7px;
    color: $text-primary;
  }

  p {
    margin-bottom: 18px;
    font-size: 12px;
  }
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(2, 7, 14, .83);
  backdrop-filter: blur(7px);
}

.editor {
  width: min(680px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 25px;
  background: #101d2e;
  border: 1px solid $border;
  border-radius: 16px;

  form {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 7px;
    color: $text-secondary;
    font-size: 11px;
  }

  input:not([type='checkbox']),
  textarea {
    width: 100%;
    padding: 11px;
    color: $text-primary;
    background: #0a1422;
    border: 1px solid $border;
    border-radius: 8px;
    outline: 0;
    font: inherit;
    font-size: 12px;
    resize: vertical;

    &:focus {
      border-color: $accent;
    }
  }

  .check-label {
    flex-direction: row;
    align-items: center;

    input {
      accent-color: $accent;
    }
  }
}

.editor-header {
  margin-bottom: 22px;

  h2 {
    margin-top: 8px;
    font-size: 21px;
  }
}

.close {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  color: $text-secondary;
  background: $bg-hover;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}

.detail-section {
  padding: 17px 0;
  border-bottom: 1px solid $border;

  h3 {
    margin-bottom: 9px;
    color: $accent-light;
    font-size: 10px;
    letter-spacing: 1px;
  }

  p {
    color: $text-secondary;
    font-size: 13px;
    line-height: 1.7;
    white-space: pre-wrap;
  }
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;

  span {
    color: $text-muted;
    font-size: 10px;
  }
}

.editor-footer {
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 17px;
  border-top: 1px solid $border;
}

@media (max-width: 1050px) {
  .notes-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 650px) {
  .notes-page {
    padding: 20px 14px;
  }

  .page-heading {
    align-items: flex-start;
    flex-direction: column;

    h1 {
      font-size: 24px;
    }
  }

  .stats {
    gap: 8px;
  }

  .stat {
    align-items: flex-start;
    flex-direction: column;
    padding: 12px;

    strong {
      font-size: 19px;
    }

    span {
      font-size: 9px;
    }
  }

  .toolbar {
    flex-wrap: wrap;

    .search {
      flex-basis: 100%;
    }

    select,
    .favorite-filter {
      flex: 1;
      min-width: 0;
    }
  }

  .notes-grid {
    grid-template-columns: 1fr;
  }

  .editor {
    padding: 18px;
  }
}

.favorite-modal-button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  color: $text-secondary;
  background: $bg-hover;
  border: 1px solid $border;
  border-radius: 8px;
  cursor: pointer;

  &:hover {
    color: #edc46d;
    border-color: #8c7040;
  }

  &.starred {
    color: #edc46d;
    background: rgba(237, 196, 109, 0.12);
    border-color: #8c7040;

    svg {
      fill: currentColor;
    }
  }
}
</style>
