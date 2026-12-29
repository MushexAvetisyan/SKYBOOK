<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  Layers3,
  RotateCw,
  Shuffle,
  Star,
  Check,
  X,
  BookOpen,
  Brain,
  Trophy,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'

import { useTerminologyStore } from '../stores/terminology'
import { useFlashcardsStore } from '../stores/flashcards'

const terminology = useTerminologyStore()
const flashcards = useFlashcardsStore()

const direction = ref('en-ru')
const selectedCategory = ref('All')
const favoritesOnly = ref(false)

const sessionCards = ref([])
const currentIndex = ref(0)
const flipped = ref(false)
const completed = ref(false)

const loading = ref(true)

const categories = computed(() => terminology.categories)

const currentTerm = computed(() => {
  const id = sessionCards.value[currentIndex.value]

  return terminology.terms.find(term => term.id === id) || null
})

const statistics = computed(() =>
    flashcards.getStatistics(terminology.terms)
)

const currentProgress = computed(() => {
  if (!sessionCards.value.length) return 0

  return Math.min(
      100,
      Math.round(currentIndex.value / sessionCards.value.length * 100)
  )
})

const frontText = computed(() => {
  if (!currentTerm.value) return ''

  return direction.value === 'en-ru'
      ? currentTerm.value.english
      : currentTerm.value.russian
})

const backText = computed(() => {
  if (!currentTerm.value) return ''

  return direction.value === 'en-ru'
      ? currentTerm.value.russian
      : currentTerm.value.english
})

const frontLanguage = computed(() =>
    direction.value === 'en-ru' ? 'ENGLISH' : 'РУССКИЙ'
)

const backLanguage = computed(() =>
    direction.value === 'en-ru' ? 'РУССКИЙ' : 'ENGLISH'
)

function shuffleArray(array) {
  const result = [...array]

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

function resetSession() {
  let available = terminology.terms.filter(term => {
    const categoryMatch =
        selectedCategory.value === 'All' ||
        term.category === selectedCategory.value

    const favoriteMatch =
        !favoritesOnly.value || term.favorite

    return categoryMatch && favoriteMatch
  })

  available = shuffleArray(available)

  sessionCards.value = available.map(term => term.id)
  currentIndex.value = 0
  flipped.value = false
  completed.value = false
}

function nextCard() {
  flipped.value = false
  currentIndex.value++

  if (currentIndex.value >= sessionCards.value.length) {
    completed.value = true
  }
}

async function answer(result) {
  if (!currentTerm.value) return

  const termId = currentTerm.value.id

  await flashcards.review(termId, result)

  if (result === 'again') {
    sessionCards.value.push(termId)
  }

  nextCard()
}

function changeDirection(value) {
  direction.value = value
  resetSession()
}

function toggleShuffle() {
  if (sessionCards.value.length < 2) return

  const remaining = sessionCards.value.slice(currentIndex.value)
  const shuffled = shuffleArray(remaining)

  sessionCards.value = [
    ...sessionCards.value.slice(0, currentIndex.value),
    ...shuffled
  ]
}

function restartSession() {
  resetSession()
}

watch([selectedCategory, favoritesOnly], resetSession)

onMounted(async () => {
  loading.value = true

  try {
    await terminology.initialize()
    await flashcards.initialize()
    resetSession()
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="flashcards-page">
    <header class="page-heading">
      <div>
        <div class="eyebrow">
          <Brain :size="15" />
          AVIATION LEARNING SYSTEM
        </div>

        <h1>Flashcards</h1>

        <p>
          Train your memory. Build your aviation knowledge.
          Развивай память и закрепляй авиационные знания.
        </p>
      </div>

      <div class="heading-icon">
        <Layers3 :size="28" />
      </div>
    </header>

    <!-- Statistics -->
    <section class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon blue">
          <BookOpen :size="20" />
        </div>
        <div>
          <span>Total Terms</span>
          <strong>{{ terminology.totalTerms }}</strong>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon green">
          <Check :size="20" />
        </div>
        <div>
          <span>Correct Reviews</span>
          <strong>{{ statistics.known }}</strong>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon purple">
          <Brain :size="20" />
        </div>
        <div>
          <span>Studied Terms</span>
          <strong>{{ statistics.studied }}</strong>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon gold">
          <Trophy :size="20" />
        </div>
        <div>
          <span>Total Reviews</span>
          <strong>{{ statistics.reviewed }}</strong>
        </div>
      </div>
    </section>

    <!-- Learning controls -->
    <section class="learning-toolbar">
      <div class="mode-selector">
        <span class="control-label">LEARNING DIRECTION</span>

        <div class="mode-buttons">
          <button
              :class="{ active: direction === 'en-ru' }"
              @click="changeDirection('en-ru')"
          >
            EN <ArrowRight :size="14" /> RU
          </button>

          <button
              :class="{ active: direction === 'ru-en' }"
              @click="changeDirection('ru-en')"
          >
            RU <ArrowRight :size="14" /> EN
          </button>
        </div>
      </div>

      <div class="filter-controls">
        <div class="category-control">
          <span class="control-label">CATEGORY</span>

          <select v-model="selectedCategory">
            <option value="All">All Categories</option>

            <option
                v-for="category in categories"
                :key="category"
                :value="category"
            >
              {{ category }}
            </option>
          </select>
        </div>

        <button
            class="favorite-filter"
            :class="{ active: favoritesOnly }"
            @click="favoritesOnly = !favoritesOnly"
        >
          <Star :size="16" />
          Favorites
        </button>

        <button class="shuffle-button" @click="toggleShuffle">
          <Shuffle :size="16" />
        </button>
      </div>
    </section>

    <!-- Loading -->
    <div v-if="loading" class="empty-state">
      Preparing your learning session...
    </div>

    <!-- Flashcard -->
    <template v-else>
      <section v-if="currentTerm && !completed" class="study-section">
        <div class="session-info">
          <div>
            <span class="control-label">YOUR LEARNING SESSION</span>
            <p>
              Card {{ currentIndex + 1 }} of
              {{ sessionCards.length }}
            </p>
          </div>

          <span class="category-badge">
            {{ currentTerm.category }}
          </span>
        </div>

        <div class="progress-track">
          <div
              class="progress-value"
              :style="{ width: `${currentProgress}%` }"
          ></div>
        </div>

        <div
            class="flashcard"
            :class="{ flipped }"
            @click="flipped = !flipped"
        >
          <div class="card-content">
            <div class="card-topline">
              <span>{{ flipped ? 'ANSWER' : 'QUESTION' }}</span>

              <Star
                  v-if="currentTerm.favorite"
                  :size="17"
                  class="card-star"
              />
            </div>

            <div class="card-center">
              <span class="language-indicator">
                {{ flipped ? backLanguage : frontLanguage }}
              </span>

              <h2>{{ flipped ? backText : frontText }}</h2>

              <template v-if="flipped">
                <div class="answer-details">
                  <p class="definition">
                    {{
                      direction === 'en-ru'
                          ? currentTerm.definitionRu
                          : currentTerm.definitionEn
                    }}
                  </p>

                  <div
                      v-if="direction === 'en-ru'
                      ? currentTerm.exampleRu
                      : currentTerm.exampleEn"
                      class="example"
                  >
                    <span>EXAMPLE</span>

                    <p>
                      {{
                        direction === 'en-ru'
                            ? currentTerm.exampleRu
                            : currentTerm.exampleEn
                      }}
                    </p>
                  </div>
                </div>
              </template>

              <p v-else class="flip-hint">
                Click the card to reveal the answer
                <br />
                Нажми на карточку, чтобы увидеть ответ
              </p>
            </div>

            <div class="card-bottomline">
              <RotateCw :size="15" />
              <span>FLIP CARD</span>
            </div>
          </div>
        </div>

        <div v-if="!flipped" class="reveal-control">
          <button @click="flipped = true">
            Reveal Answer
            <ArrowRight :size="16" />
          </button>
        </div>

        <div v-else class="answer-controls">
          <p>How well did you know this term?</p>

          <div class="answer-buttons">
            <button class="again-button" @click="answer('again')">
              <X :size="18" />
              Again
              <small>Повторить</small>
            </button>

            <button class="know-button" @click="answer('known')">
              <Check :size="18" />
              Know
              <small>Знаю</small>
            </button>
          </div>
        </div>
      </section>

      <!-- Empty session -->
      <section v-else-if="!completed" class="empty-state">
        <div class="empty-icon">
          <Layers3 :size="28" />
        </div>

        <h2>No flashcards available</h2>

        <p>
          Add aviation terms to your dictionary or change the selected category.
        </p>

        <router-link to="/terminology" class="text-link">
          Open Aviation Terminology
          <ArrowRight :size="16" />
        </router-link>
      </section>

      <!-- Completed session -->
      <section v-else class="completed-card">
        <div class="completed-icon">
          <Trophy :size="34" />
        </div>

        <span class="eyebrow">SESSION COMPLETED</span>

        <h2>Excellent work!</h2>

        <p>
          You've completed this learning session.
          Отличная работа! Продолжай изучать авиацию.
        </p>

        <div class="completion-stats">
          <div>
            <strong>{{ currentIndex }}</strong>
            <span>Cards reviewed</span>
          </div>

          <div>
            <strong>{{ statistics.known }}</strong>
            <span>Correct reviews</span>
          </div>
        </div>

        <button class="restart-button" @click="restartSession">
          <RotateCw :size="17" />
          Start Again
        </button>
      </section>
    </template>
  </div>
</template>

<style lang="scss" scoped>
@use '../assets/styles/variables' as *;

.flashcards-page {
  max-width: 1500px;
  margin: 0 auto;
  padding: 34px;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;

  h1 {
    margin: 12px 0 8px;
    font-size: 29px;
  }

  p {
    color: $text-secondary;
    font-size: 13px;
    line-height: 1.6;
  }
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  color: $accent-light;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

.heading-icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  color: $accent-light;
  background: rgba(69, 169, 232, .1);
  border: 1px solid $border;
  border-radius: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 25px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;

  span {
    display: block;
    color: $text-secondary;
    font-size: 11px;
    margin-bottom: 5px;
  }

  strong {
    font-size: 22px;
  }
}

.stat-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 11px;

  &.blue {
    color: #55b9f3;
    background: rgba(69, 169, 232, .13);
  }

  &.green {
    color: #69d5a0;
    background: rgba(105, 213, 160, .12);
  }

  &.purple {
    color: #b99af5;
    background: rgba(185, 154, 245, .13);
  }

  &.gold {
    color: #e8bc62;
    background: rgba(232, 188, 98, .13);
  }
}

.learning-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  padding: 19px;
  margin-bottom: 27px;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;
}

.control-label {
  display: block;
  color: $text-muted;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1px;
  margin-bottom: 9px;
}

.mode-buttons {
  display: flex;
  gap: 7px;

  button {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    color: $text-secondary;
    background: $bg-secondary;
    border: 1px solid $border;
    border-radius: 8px;
    font-size: 12px;
    cursor: pointer;

    &.active {
      color: white;
      background: rgba(69, 169, 232, .15);
      border-color: $accent;
    }
  }
}

.filter-controls {
  display: flex;
  align-items: flex-end;
  gap: 9px;
}

.category-control select {
  height: 38px;
  min-width: 150px;
  padding: 0 11px;
  color: $text-primary;
  background: $bg-secondary;
  border: 1px solid $border;
  border-radius: 8px;
  font-size: 11px;
}

.favorite-filter,
.shuffle-button {
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0 12px;
  color: $text-secondary;
  background: $bg-secondary;
  border: 1px solid $border;
  border-radius: 8px;
  font-size: 11px;
  cursor: pointer;

  &.active {
    color: #edc46d;
    border-color: rgba(237, 196, 109, .45);
  }
}

.shuffle-button {
  width: 39px;
  padding: 0;
}

.study-section {
  max-width: 760px;
  margin: 0 auto;
}

.session-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;

  p {
    color: $text-secondary;
    font-size: 12px;
  }
}

.category-badge {
  padding: 6px 11px;
  color: $accent-light;
  background: rgba(69, 169, 232, .1);
  border-radius: 6px;
  font-size: 10px;
}

.progress-track {
  height: 5px;
  margin-bottom: 20px;
  overflow: hidden;
  background: $bg-hover;
  border-radius: 5px;
}

.progress-value {
  height: 100%;
  background: $accent;
  border-radius: inherit;
  transition: width .25s ease;
}

.flashcard {
  min-height: 355px;
  padding: 26px;
  background:
      radial-gradient(circle at 50% 45%, rgba(69, 169, 232, .12), transparent 55%),
      linear-gradient(145deg, #14253b, #0c1727);
  border: 1px solid rgba(69, 169, 232, .22);
  border-radius: 19px;
  cursor: pointer;
  transition: border-color .2s ease, transform .2s ease;

  &:hover {
    border-color: rgba(69, 169, 232, .55);
  }

  &.flipped {
    background:
        radial-gradient(circle at 50% 45%, rgba(105, 213, 160, .09), transparent 55%),
        linear-gradient(145deg, #142a31, #0c1727);
  }
}

.card-content {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-topline,
.card-bottomline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: $text-muted;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.3px;
}

.card-star {
  color: #edc46d;
}

.card-center {
  text-align: center;
  padding: 25px 10px;

  h2 {
    margin: 17px 0;
    font-size: clamp(25px, 4vw, 37px);
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
}

.language-indicator {
  color: $accent-light;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.flip-hint {
  margin-top: 28px;
  color: $text-muted;
  font-size: 11px;
  line-height: 1.8;
}

.answer-details {
  max-width: 530px;
  margin: 20px auto 0;

  .definition {
    color: #c0ccda;
    font-size: 13px;
    line-height: 1.7;
  }
}

.example {
  margin-top: 18px;
  padding: 13px;
  background: rgba(0, 0, 0, .17);
  border-radius: 9px;

  span {
    color: $text-muted;
    font-size: 9px;
    letter-spacing: 1px;
  }

  p {
    margin-top: 7px;
    color: $text-secondary;
    font-size: 12px;
    line-height: 1.6;
  }
}

.card-bottomline {
  justify-content: center;
  gap: 8px;
}

.reveal-control {
  display: flex;
  justify-content: center;
  margin-top: 19px;

  button {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 23px;
    color: white;
    background: #238bc7;
    border: 0;
    border-radius: 9px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      background: #35a5e5;
    }
  }
}

.answer-controls {
  margin-top: 20px;
  text-align: center;

  > p {
    margin-bottom: 13px;
    color: $text-secondary;
    font-size: 12px;
  }
}

.answer-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    padding: 13px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;

    small {
      font-size: 10px;
      font-weight: 400;
      opacity: .8;
    }
  }
}

.again-button {
  color: #ff9999;
  background: rgba(235, 91, 91, .1);
  border: 1px solid rgba(235, 91, 91, .3);
}

.know-button {
  color: #72dba8;
  background: rgba(75, 193, 133, .1);
  border: 1px solid rgba(75, 193, 133, .3);
}

.empty-state,
.completed-card {
  padding: 60px 20px;
  text-align: center;
  background: $bg-card;
  border: 1px dashed $border;
  border-radius: $radius-md;

  h2 {
    margin: 15px 0 8px;
    font-size: 20px;
  }

  p {
    max-width: 450px;
    margin: 0 auto 20px;
    color: $text-secondary;
    font-size: 12px;
    line-height: 1.7;
  }
}

.empty-icon,
.completed-icon {
  display: inline-grid;
  place-items: center;
  width: 60px;
  height: 60px;
  color: $accent-light;
  background: rgba(69, 169, 232, .1);
  border-radius: 16px;
}

.completed-icon {
  color: #e8bc62;
  background: rgba(232, 188, 98, .12);
  margin-bottom: 20px;
}

.completed-card .eyebrow {
  justify-content: center;
}

.completion-stats {
  display: flex;
  justify-content: center;
  gap: 45px;
  margin: 27px 0;

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 24px;
    margin-bottom: 5px;
  }

  span {
    color: $text-secondary;
    font-size: 11px;
  }
}

.restart-button,
.text-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 11px 17px;
  color: white;
  background: #238bc7;
  border: 0;
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
}

@media (max-width: 1000px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .learning-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .filter-controls {
    width: 100%;
    flex-wrap: wrap;
  }
}

@media (max-width: 650px) {
  .flashcards-page {
    padding: 20px 14px;
  }

  .page-heading h1 {
    font-size: 24px;
  }

  .heading-icon {
    width: 46px;
    height: 46px;
  }

  .stats-grid {
    gap: 9px;
  }

  .stat-card {
    padding: 12px;
    gap: 9px;

    strong {
      font-size: 19px;
    }

    span {
      font-size: 10px;
    }
  }

  .stat-icon {
    width: 35px;
    height: 35px;
  }

  .filter-controls {
    align-items: stretch;
  }

  .category-control {
    flex: 1;
    min-width: 100%;
  }

  .category-control select {
    width: 100%;
  }

  .flashcard {
    min-height: 330px;
    padding: 19px;
  }

  .card-content {
    min-height: 290px;
  }

  .answer-buttons {
    grid-template-columns: 1fr;
  }
}
</style>