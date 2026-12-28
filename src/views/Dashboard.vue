
<script setup>
import {
  BookOpen, Layers, ClipboardList, NotebookPen,
  ArrowUpRight, Clock3, Plane, Plus, GraduationCap
} from 'lucide-vue-next'

const statistics = [
  {
    label: 'Terminology / Термины',
    value: '0',
    description: 'Aviation vocabulary',
    icon: BookOpen
  },
  {
    label: 'Flashcards / Карточки',
    value: '0',
    description: 'Learning materials',
    icon: Layers
  },
  {
    label: 'Procedures / Процедуры',
    value: '0',
    description: 'Study procedures',
    icon: ClipboardList
  },
  {
    label: 'Notes / Заметки',
    value: '0',
    description: 'Personal knowledge',
    icon: NotebookPen
  }
]

const quickActions = [
  { title: 'Add Terminology', subtitle: 'Добавить термин', icon: BookOpen, path: '/terminology' },
  { title: 'Create Flashcard', subtitle: 'Создать карточку', icon: Layers, path: '/flashcards' },
  { title: 'Write a Note', subtitle: 'Создать заметку', icon: NotebookPen, path: '/notes' },
  { title: 'Add Procedure', subtitle: 'Добавить процедуру', icon: ClipboardList, path: '/procedures' }
]

const learningTopics = [
  { title: 'General Aviation Knowledge', subtitle: 'Общие знания об авиации', progress: 0 },
  { title: 'Cabin Crew Responsibilities', subtitle: 'Обязанности бортпроводников', progress: 0 },
  { title: 'Aviation Safety', subtitle: 'Авиационная безопасность', progress: 0 },
  { title: 'Emergency Procedures', subtitle: 'Аварийные процедуры', progress: 0 }
]
</script>

<template>
  <div class="dashboard">

    <section class="welcome-banner">
      <div class="welcome-content">
        <span class="eyebrow">WELCOME TO YOUR AVIATION WORLD</span>

        <h1>Knowledge is your<br /><span>altitude.</span></h1>

        <p>
          Your personal aviation knowledge system.
          Learn, organize and master aviation.
        </p>

        <div class="welcome-tags">
          <span><Plane :size="14" /> AVIATION</span>
          <span><GraduationCap :size="14" /> LEARNING</span>
          <span>ENGLISH + РУССКИЙ</span>
        </div>
      </div>

      <div class="banner-decoration">
        <Plane :size="150" stroke-width="0.7" />
        <div class="orbit orbit-one"></div>
        <div class="orbit orbit-two"></div>
      </div>
    </section>

    <section class="section">
      <div class="section-heading">
        <div>
          <span class="section-label">YOUR KNOWLEDGE</span>
          <h3>Knowledge Overview / Обзор знаний</h3>
        </div>
      </div>

      <div class="stats-grid">
        <article
            v-for="item in statistics"
            :key="item.label"
            class="stat-card"
        >
          <div class="stat-top">
            <div class="stat-icon">
              <component :is="item.icon" :size="21" />
            </div>
            <ArrowUpRight :size="17" class="stat-arrow" />
          </div>

          <strong class="stat-value">{{ item.value }}</strong>
          <h4>{{ item.label }}</h4>
          <span>{{ item.description }}</span>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-heading">
        <div>
          <span class="section-label">QUICK ACCESS</span>
          <h3>Quick Actions / Быстрые действия</h3>
        </div>
      </div>

      <div class="actions-grid">
        <router-link
            v-for="action in quickActions"
            :key="action.title"
            :to="action.path"
            class="action-card"
        >
          <div class="action-icon">
            <component :is="action.icon" :size="22" />
          </div>

          <div>
            <strong>{{ action.title }}</strong>
            <span>{{ action.subtitle }}</span>
          </div>

          <Plus :size="17" class="action-plus" />
        </router-link>
      </div>
    </section>

    <section class="section bottom-grid">
      <div class="learning-panel">
        <div class="section-heading">
          <div>
            <span class="section-label">STUDY PROGRAM</span>
            <h3>Learning Categories / Учебные категории</h3>
          </div>
        </div>

        <div class="topic-list">
          <div
              v-for="topic in learningTopics"
              :key="topic.title"
              class="topic-item"
          >
            <div class="topic-info">
              <div>
                <strong>{{ topic.title }}</strong>
                <span>{{ topic.subtitle }}</span>
              </div>
              <span class="percentage">{{ topic.progress }}%</span>
            </div>

            <div class="progress-track">
              <div
                  class="progress-value"
                  :style="{ width: topic.progress + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="recent-panel">
        <div class="section-heading">
          <div>
            <span class="section-label">RECENT ACTIVITY</span>
            <h3>Recent Materials / Последние материалы</h3>
          </div>
        </div>

        <div class="empty-state">
          <div class="empty-icon">
            <Clock3 :size="27" />
          </div>
          <strong>No materials yet</strong>
          <span>Пока нет добавленных материалов</span>
          <p>Start building your aviation library.</p>
        </div>
      </div>
    </section>

    <footer class="dashboard-footer">
      <span>SKYBOOK AVIATION KNOWLEDGE SYSTEM</span>
      <span>LEARN · UNDERSTAND · REMEMBER</span>
    </footer>
  </div>
</template>

<style scoped lang="scss">
@use '../assets/styles/variables' as *;

.dashboard {
  padding: 28px 32px;
  max-width: 1600px;
  margin: auto;
}

.welcome-banner {
  min-height: 250px;
  background:
      radial-gradient(ellipse at 85% 50%, rgba(41, 121, 177, .25), transparent 45%),
      linear-gradient(115deg, #10253b, #0c1728 65%);
  border: 1px solid rgba(90, 165, 220, .15);
  border-radius: $radius-lg;
  padding: 35px 40px;
  position: relative;
  overflow: hidden;
}

.welcome-content {
  position: relative;
  z-index: 2;
}

.eyebrow, .section-label {
  color: $accent;
  font-size: 12px;
  letter-spacing: 1.7px;
  font-weight: 700;
}

.welcome-banner h1 {
  margin-top: 17px;
  font-size: clamp(27px, 4vw, 43px);
  line-height: 1.15;
  letter-spacing: -1px;

  span {
    color: $accent-light;
  }
}

.welcome-banner p {
  margin-top: 12px;
  font-size: 18px;
  color: $text-secondary;
  max-width: 390px;
  line-height: 1.7;
}

.welcome-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 20px;

  span {
    display: flex;
    align-items: center;
    gap: 6px;
    color: $text-secondary;
    font-size: 12px;
    border: 1px solid $border;
    padding: 7px 10px;
    border-radius: 7px;
  }
}

.banner-decoration {
  position: absolute;
  right: 8%;
  top: 50%;
  transform: translateY(-50%);
  width: 240px;
  height: 240px;
  display: grid;
  place-items: center;
  color: rgba(101, 187, 241, .65);

  > svg {
    transform: rotate(-15deg);
    z-index: 2;
  }
}

.orbit {
  position: absolute;
  border: 1px solid rgba(91, 175, 231, .16);
  border-radius: 50%;
}

.orbit-one {
  width: 200px;
  height: 200px;
}

.orbit-two {
  width: 245px;
  height: 245px;
}

.section {
  margin-top: 34px;
}

.section-heading {
  margin-bottom: 17px;

  h3 {
    font-size: 15px;
    margin-top: 7px;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.stat-card {
  padding: 19px;
  border: 1px solid $border;
  background: $bg-card;
  border-radius: $radius-md;
  transition: $transition;

  &:hover {
    border-color: rgba(69, 169, 232, .4);
    transform: translateY(-3px);
  }

  .stat-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stat-icon {
    color: $accent-light;
    background: rgba(69, 169, 232, .12);
    border-radius: 10px;
    padding: 10px;
  }

  .stat-arrow {
    color: $text-muted;
  }

  .stat-value {
    display: block;
    font-size: 30px;
    margin-top: 19px;
  }

  h4 {
    font-size: 15px;
    margin-top: 6px;
  }

  > span {
    display: block;
    margin-top: 7px;
    font-size: 14px;
    color: $text-muted;
  }
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.action-card {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 15px;
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;
  transition: $transition;

  &:hover {
    border-color: $accent;
    background: $bg-hover;
  }

  strong, span {
    display: block;
  }

  strong {
    font-size: 15px;
  }

  span {
    margin-top: 5px;
    font-size: 14px;
    color: $text-muted;
  }

  > div:nth-child(2) {
    min-width: 0;
  }

  .action-icon {
    color: $accent-light;
    background: rgba(69, 169, 232, .12);
    padding: 10px;
    border-radius: 10px;
    flex-shrink: 0;
  }

  .action-plus {
    color: $text-muted;
    margin-left: auto;
    flex-shrink: 0;
  }
}

.bottom-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
}

.learning-panel, .recent-panel {
  background: $bg-card;
  border: 1px solid $border;
  border-radius: $radius-md;
  padding: 21px;
  min-width: 0;
}

.topic-item {
  padding: 14px 0;
  border-bottom: 1px solid $border;

  &:last-child {
    border-bottom: 0;
  }
}

.topic-info {
  display: flex;
  justify-content: space-between;
  gap: 10px;

  strong, span {
    display: block;
  }

  strong {
    font-size: 15px;
  }

  div > span {
    margin-top: 5px;
    font-size: 14px;
    color: $text-muted;
  }

  .percentage {
    color: $accent-light;
    font-size: 14px;
  }
}

.progress-track {
  height: 5px;
  margin-top: 12px;
  border-radius: 10px;
  background: $bg-hover;
  overflow: hidden;
}

.progress-value {
  height: 100%;
  background: $accent;
  border-radius: inherit;
}

.empty-state {
  min-height: 190px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  text-align: center;

  .empty-icon {
    color: $text-muted;
    background: $bg-hover;
    padding: 14px;
    border-radius: 50%;
    margin-bottom: 12px;
  }

  strong {
    font-size: 16px;
  }

  span, p {
    font-size: 15px;
    color: $text-muted;
    margin-top: 7px;
  }
}

.dashboard-footer {
  border-top: 1px solid $border;
  margin-top: 32px;
  padding: 18px 0;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: $text-muted;
  font-size: 12px;
  letter-spacing: 1px;
}

@media(max-width: 1050px) {
  .stats-grid, .actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .banner-decoration {
    right: 0;
    opacity: .4;
  }
}

@media(max-width: 650px) {
  .dashboard {
    padding: 17px 13px;
  }

  .welcome-banner {
    padding: 25px 20px;
    min-height: 230px;
  }

  .banner-decoration {
    right: -90px;
    opacity: .2;
  }

  .bottom-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    gap: 9px;
  }

  .stat-card {
    padding: 13px;

    .stat-value {
      font-size: 24px;
    }

    h4 {
      font-size: 9px;
    }
  }

  .actions-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-footer {
    flex-direction: column;
  }
}
</style>
