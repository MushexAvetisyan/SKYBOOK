<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Search,
  Plus,
  Star,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Languages,
  Plane,
  Tag
} from 'lucide-vue-next'

import { useTerminologyStore } from '../stores/terminology'

const store = useTerminologyStore()

const searchQuery = ref('')
const selectedCategory = ref('All')
const favoritesOnly = ref(false)
const modalOpen = ref(false)
const editingId = ref(null)
const categoryMode = ref('existing')
const newCategory = ref('')

const emptyForm = () => ({
  english: '',
  russian: '',
  definitionEn: '',
  definitionRu: '',
  exampleEn: '',
  exampleRu: '',
  category: 'General',
  tagsText: '',
  favorite: false
})

const form = ref(emptyForm())

onMounted(() => {
  store.initialize()
})

const filteredTerms = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return store.terms.filter(term => {
    const matchesSearch = !query || [
      term.english,
      term.russian,
      term.definitionEn,
      term.definitionRu,
      ...(term.tags || [])
    ].some(value => String(value).toLowerCase().includes(query))

    const matchesCategory =
        selectedCategory.value === 'All' ||
        term.category === selectedCategory.value

    const matchesFavorite =
        !favoritesOnly.value || term.favorite

    return matchesSearch && matchesCategory && matchesFavorite
  }).sort((a, b) => a.english.localeCompare(b.english))
})

function openCreateModal() {
  editingId.value = null
  form.value = emptyForm()
  modalOpen.value = true
  categoryMode.value = 'existing'
  newCategory.value = ''
}

function openEditModal(term) {
  editingId.value = term.id

  form.value = {
    english: term.english,
    russian: term.russian,
    definitionEn: term.definitionEn,
    definitionRu: term.definitionRu,
    exampleEn: term.exampleEn,
    exampleRu: term.exampleRu,
    category: term.category,
    tagsText: (term.tags || []).join(', '),
    favorite: term.favorite
  }
  categoryMode.value = store.categories.includes(term.category)
      ? 'existing'
      : 'new'

  newCategory.value = categoryMode.value === 'new'
      ? term.category
      : ''

  modalOpen.value = true
}

async function saveTerm() {
  if (!form.value.english.trim() || !form.value.russian.trim()) {
    alert('Please enter the English term and Russian translation.')
    return
  }

  const finalCategory = categoryMode.value === 'new'
      ? newCategory.value.trim()
      : form.value.category.trim()

  if (!finalCategory) {
    alert('Please choose or enter a category.')
    return
  }

  const data = {
    english: form.value.english.trim(),
    russian: form.value.russian.trim(),
    definitionEn: form.value.definitionEn.trim(),
    definitionRu: form.value.definitionRu.trim(),
    exampleEn: form.value.exampleEn.trim(),
    exampleRu: form.value.exampleRu.trim(),
    category: finalCategory,
    tags: form.value.tagsText
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
    favorite: form.value.favorite
  }

  if (editingId.value) {
    await store.updateTerm(editingId.value, data)
  } else {
    await store.addTerm(data)
  }

  modalOpen.value = false
}

async function removeTerm(term) {
  const confirmed = confirm(
      `Delete "${term.english}"?\nУдалить этот термин?`
  )

  if (confirmed) {
    await store.deleteTerm(term.id)
  }
}

async function toggleFavorite(term) {
  await store.toggleFavorite(term.id)
}
</script>

<template>
  <div class="terminology-page">
    <section class="page-heading">
      <div>
        <div class="eyebrow">
          <Plane :size="15" />
          KNOWLEDGE DATABASE
        </div>

        <h1>Aviation Terminology</h1>

        <p>
          Build your aviation vocabulary.
          Изучай и запоминай авиационные термины.
        </p>
      </div>

      <button class="add-button" @click="openCreateModal">
        <Plus :size="18" />
        Add Term
      </button>
    </section>

    <section class="stats-row">
      <div class="stat-card">
        <div class="stat-icon blue">
          <BookOpen :size="20" />
        </div>
        <div>
          <span>Total Terms</span>
          <strong>{{ store.totalTerms }}</strong>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon gold">
          <Star :size="20" />
        </div>
        <div>
          <span>Favorites</span>
          <strong>{{ store.favoriteTerms.length }}</strong>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon purple">
          <Tag :size="20" />
        </div>
        <div>
          <span>Categories</span>
          <strong>{{ store.categories.length }}</strong>
        </div>
      </div>
    </section>

    <section class="toolbar">
      <div class="search-box">
        <Search :size="19" />
        <input
            v-model="searchQuery"
            type="text"
            placeholder="Search in English or Russian..."
        />
        <kbd>SEARCH</kbd>
      </div>

      <select v-model="selectedCategory">
        <option value="All">All Categories</option>
        <option
            v-for="category in store.categories"
            :key="category"
            :value="category"
        >
          {{ category }}
        </option>
      </select>

      <button
          class="filter-button"
          :class="{ active: favoritesOnly }"
          @click="favoritesOnly = !favoritesOnly"
      >
        <Star :size="16" />
        Favorites
      </button>
    </section>

    <div class="results-heading">
      <div>
        <h2>Terminology Database</h2>
        <span>{{ filteredTerms.length }} terms found</span>
      </div>

      <span class="language-label">
        <Languages :size="15" />
        ENGLISH / РУССКИЙ
      </span>
    </div>

    <div v-if="store.loading" class="empty-state">
      Loading terminology...
    </div>

    <div v-else-if="filteredTerms.length" class="terms-grid">
      <article
          v-for="term in filteredTerms"
          :key="term.id"
          class="term-card"
      >
        <div class="card-top">
          <span class="category-label">{{ term.category }}</span>

          <div class="card-actions">
            <button
                type="button"
                class="icon-button favorite-button"
                :class="{ selected: term.favorite }"
                :title="term.favorite ? 'Remove from favorites' : 'Add to favorites'"
                @click.stop="toggleFavorite(term)"
            >
              <Star :size="17" />
            </button>

            <button
                class="icon-button"
                title="Edit term"
                @click="openEditModal(term)"
            >
              <Pencil :size="16" />
            </button>

            <button
                class="icon-button delete-button"
                title="Delete term"
                @click="removeTerm(term)"
            >
              <Trash2 :size="16" />
            </button>
          </div>
        </div>

        <h3>{{ term.english }}</h3>
        <div class="translation">{{ term.russian }}</div>

        <div class="term-divider"></div>

        <div class="definition-block">
          <span class="field-label">DEFINITION / ОПРЕДЕЛЕНИЕ</span>
          <p>{{ term.definitionEn || 'No English definition added.' }}</p>
          <p class="russian-text">
            {{ term.definitionRu || 'Определение не добавлено.' }}
          </p>
        </div>

        <div
            v-if="term.exampleEn || term.exampleRu"
            class="example-block"
        >
          <span class="field-label">EXAMPLE / ПРИМЕР</span>
          <p>{{ term.exampleEn }}</p>
          <p class="russian-text">{{ term.exampleRu }}</p>
        </div>

        <div v-if="term.tags?.length" class="tags">
          <span v-for="tag in term.tags" :key="tag">
            #{{ tag }}
          </span>
        </div>
      </article>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon">
        <Search :size="28" />
      </div>

      <h3>No terms found</h3>
      <p>Попробуй изменить запрос или добавить новый термин.</p>

      <button class="add-button" @click="openCreateModal">
        <Plus :size="17" />
        Add First Term
      </button>
    </div>

    <!-- Add / Edit Modal -->
    <div
        v-if="modalOpen"
        class="modal-overlay"
    >
      <div class="term-modal">
        <div class="modal-header">
          <div>
            <span class="eyebrow">TERMINOLOGY DATABASE</span>
            <h2>
              {{ editingId ? 'Edit Term' : 'Add New Term' }}
            </h2>
          </div>

          <button class="close-button" @click="modalOpen = false">
            <X :size="21" />
          </button>
        </div>

        <form @submit.prevent="saveTerm">
          <div class="form-grid">
            <label>
              English Term *
              <input v-model="form.english" required placeholder="Cabin Crew" />
            </label>

            <label>
              Russian Translation *
              <input v-model="form.russian" required placeholder="Бортпроводники" />
            </label>

            <label class="full-width">
              Category

              <select v-model="categoryMode">
                <option value="existing">Choose existing category</option>
                <option value="new">Create new category</option>
              </select>

              <select
                  v-if="categoryMode === 'existing'"
                  v-model="form.category"
              >
                <option
                    v-for="category in store.categories"
                    :key="category"
                    :value="category"
                >
                  {{ category }}
                </option>
              </select>

              <input
                  v-else
                  v-model="newCategory"
                  placeholder="Enter new category..."
              />
            </label>

            <label class="full-width">
              Definition — English
              <textarea
                  v-model="form.definitionEn"
                  rows="3"
                  placeholder="Enter the English definition..."
              />
            </label>

            <label class="full-width">
              Определение — Русский
              <textarea
                  v-model="form.definitionRu"
                  rows="3"
                  placeholder="Введите определение на русском..."
              />
            </label>

            <label class="full-width">
              Example — English
              <textarea
                  v-model="form.exampleEn"
                  rows="2"
                  placeholder="Example sentence..."
              />
            </label>

            <label class="full-width">
              Пример — Русский
              <textarea
                  v-model="form.exampleRu"
                  rows="2"
                  placeholder="Пример предложения..."
              />
            </label>

            <label class="full-width">
              Tags
              <input
                  v-model="form.tagsText"
                  placeholder="safety, aircraft, crew"
              />
              <small>Separate tags with commas.</small>
            </label>

            <label class="favorite-option full-width">
              <input v-model="form.favorite" type="checkbox" />
              Add to favorites
            </label>
          </div>

          <div class="modal-footer">
            <button
                type="button"
                class="cancel-button"
                @click="modalOpen = false"
            >
              Cancel
            </button>

            <button type="submit" class="add-button">
              {{ editingId ? 'Save Changes' : 'Create Term' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '../assets/styles/variables' as *;

.terminology-page {
  padding: 34px;
  max-width: 1600px;
  margin: 0 auto;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;

  h1 {
    font-size: 29px;
    margin: 12px 0 8px;
    letter-spacing: -0.7px;
  }

  p {
    color: $text-secondary;
    font-size: 16px;
  }
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  color: $accent-light;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.add-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 12px 17px;
  border: 0;
  border-radius: 9px;
  background: #238bc7;
  color: white;
  font-size: 13px;
  font-weight: 600;
  transition: $transition;

  &:hover {
    background: #35a5e5;
    transform: translateY(-1px);
  }
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 26px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 19px;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;

  span {
    display: block;
    color: $text-secondary;
    font-size: 16px;
    margin-bottom: 5px;
  }

  strong {
    font-size: 23px;
  }
}

.stat-icon {
  width: 43px;
  height: 43px;
  border-radius: 11px;
  display: grid;
  place-items: center;

  &.blue {
    color: #55b9f3;
    background: rgba(69, 169, 232, .13);
  }

  &.gold {
    color: #e8bc62;
    background: rgba(232, 188, 98, .13);
  }

  &.purple {
    color: #b99af5;
    background: rgba(185, 154, 245, .13);
  }
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;

  select,
  .filter-button {
    height: 46px;
    padding: 0 14px;
    background: $bg-secondary;
    color: $text-primary;
    border: 1px solid $border;
    border-radius: 9px;
    font-size: 16px;
  }

  select {
    min-width: 175px;
  }
}

.search-box {
  display: flex;
  align-items: center;
  gap: 11px;
  flex: 1;
  height: 46px;
  padding: 0 14px;
  background: $bg-secondary;
  border: 1px solid $border;
  border-radius: 9px;
  color: $text-secondary;

  input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: $text-primary;
    font-size: 13px;
  }

  kbd {
    color: $text-muted;
    font-size: 15px;
    white-space: nowrap;
  }
}

.filter-button {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;

  &.active {
    color: #edc46d;
    border-color: rgba(237, 196, 109, .4);
  }
}

.results-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;

  h2 {
    font-size: 20px;
    margin-bottom: 5px;
  }

  span {
    color: $text-secondary;
    font-size: 16px;
  }

  .language-label {
    display: flex;
    align-items: center;
    gap: 7px;
    color: $accent-light;
    font-size: 10px;
    letter-spacing: .7px;
  }
}

.terms-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 25px;
}

.term-card {
  text-align: center;
  min-width: 0;
  padding: 21px;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;
  transition: $transition;

  &:hover {
    border-color: rgba(69, 169, 232, .35);
    transform: translateY(-2px);
  }

  h3 {
    font-size: 22px;
    margin-top: 15px;
    margin-bottom: 5px;
  }
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.category-label {
  padding: 5px 9px;
  color: $accent-light;
  background: rgba(69, 169, 232, .1);
  border-radius: 5px;
  font-size: 14px;
}

.card-actions {
  display: flex;
  gap: 5px;
}

.icon-button,
.close-button {
  display: grid;
  place-items: center;
  width: 31px;
  height: 31px;
  color: $text-secondary;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 7px;
  cursor: pointer;

  &:hover {
    color: white;
    background: $bg-hover;
    border-color: $border;
  }

  &.selected {
    color: #edc46d;
  }
}

.delete-button:hover {
  color: #ff7373;
}

.translation {
  color: $accent-light;
  font-size: 16px;
}

.term-divider {
  height: 1px;
  background: $border;
  margin: 17px 0;
}

.field-label {
  display: block;
  margin-bottom: 9px;
  color: $text-muted;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
}

.definition-block,
.example-block {
  p {
    color: #c0ccda;
    font-size: 15px;
    line-height: 1.65;
  }

  .russian-text {
    color: $text-secondary;
    margin-top: 5px;
  }
}

.example-block {
  margin-top: 17px;
  padding-top: 15px;
  border-top: 1px solid $border;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 17px;

  span {
    color: $text-muted;
    font-size: 10px;
  }
}

.empty-state {
  padding: 65px 20px;
  text-align: center;
  background: $bg-card;
  border: 1px dashed $border;
  border-radius: $radius-md;

  h3 {
    margin: 15px 0 7px;
  }

  p {
    margin-bottom: 20px;
    color: $text-secondary;
    font-size: 13px;
  }
}

.empty-icon {
  display: inline-grid;
  place-items: center;
  width: 55px;
  height: 55px;
  color: $accent-light;
  background: rgba(69, 169, 232, .1);
  border-radius: 15px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(2, 7, 14, .82);
  backdrop-filter: blur(7px);
}

.term-modal {
  width: min(680px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 25px;
  background: #101d2e;
  border: 1px solid $border;
  border-radius: 17px;
  box-shadow: 0 25px 80px rgba(0, 0, 0, .4);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  h2 {
    margin-top: 8px;
    font-size: 21px;
  }
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px;

  label {
    display: flex;
    flex-direction: column;
    gap: 8px;
    color: $text-secondary;
    font-size: 11px;
  }

  input:not([type='checkbox']),
  textarea {
    width: 100%;
    padding: 11px 12px;
    color: $text-primary;
    background: #0a1422;
    border: 1px solid $border;
    border-radius: 8px;
    outline: none;
    font-size: 12px;
    resize: vertical;

    &:focus {
      border-color: $accent;
    }
  }

  small {
    color: $text-muted;
  }

  .full-width {
    grid-column: 1 / -1;
  }

  .favorite-option {
    flex-direction: row;
    align-items: center;
    cursor: pointer;

    input {
      accent-color: $accent;
    }
  }
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 25px;
  padding-top: 18px;
  border-top: 1px solid $border;
}

.cancel-button {
  padding: 11px 17px;
  color: $text-secondary;
  background: $bg-hover;
  border: 1px solid $border;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 900px) {
  .terminology-page {
    padding: 24px;
  }

  .terms-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 650px) {
  .terminology-page {
    padding: 20px 14px;
  }

  .page-heading {
    align-items: flex-start;
    flex-direction: column;

    h1 {
      font-size: 24px;
    }
  }

  .stats-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .toolbar {
    flex-wrap: wrap;

    .search-box {
      flex-basis: 100%;
    }

    select,
    .filter-button {
      flex: 1;
      min-width: 0;
    }
  }

  .results-heading {
    align-items: flex-start;
    gap: 12px;
    flex-direction: column;
  }

  .form-grid {
    grid-template-columns: 1fr;

    .full-width {
      grid-column: auto;
    }
  }

  .term-modal {
    padding: 18px;
  }
}
</style>