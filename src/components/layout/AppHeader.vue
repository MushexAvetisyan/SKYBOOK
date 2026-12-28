
<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import { Search, Bell, CircleUserRound } from 'lucide-vue-next'

const route = useRoute()

const titles = {
  '/': 'Dashboard / Главная',
  '/terminology': 'Aviation Terminology / Авиационные термины',
  '/procedures': 'Procedures / Процедуры',
  '/flashcards': 'Flashcards / Учебные карточки',
  '/notes': 'Notes / Заметки',
  '/references': 'Reference Library / Справочники',
  '/photos': 'Photo Library / Фотографии',
  '/pdf-library': 'PDF Library / PDF библиотека',
  '/settings': 'Settings / Настройки'
}

const pageTitle = computed(() => titles[route.path] || 'SKYBOOK')
</script>

<template>
  <header class="header">
    <div class="page-info">
      <span>AVIATION KNOWLEDGE SYSTEM</span>
      <h2>{{ pageTitle }}</h2>
    </div>

    <div class="header-actions">
      <button class="icon-button" title="Search / Поиск">
        <Search :size="19" />
      </button>

      <button class="icon-button" title="Notifications / Уведомления">
        <Bell :size="19" />
      </button>

      <div class="profile">
        <div class="avatar">
          <CircleUserRound :size="23" />
        </div>
        <div class="profile-info">
          <strong>My SKYBOOK</strong>
          <span>Personal Library</span>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
@use '../../assets/styles/variables' as *;

.header {
  height: 88px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid $border;
  background: rgba(13, 23, 39, .8);
  gap: 15px;
}

.page-info {
  min-width: 0;

  span {
    font-size: 13px;
    color: $text-muted;
    letter-spacing: 1.5px;
  }

  h2 {
    font-size: 17px;
    margin-top: 7px;
    font-weight: 600;
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.icon-button {
  width: 38px;
  height: 38px;
  border: 1px solid $border;
  border-radius: 10px;
  background: $bg-card;
  color: $text-secondary;
  display: grid;
  place-items: center;

  &:hover {
    color: $accent;
  }
}

.profile {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 8px;
}

.avatar {
  width: 38px;
  height: 38px;
  background: $bg-hover;
  color: $accent-light;
  border-radius: 50%;
  display: grid;
  place-items: center;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 4px;

  strong {
    font-size: 11px;
  }

  span {
    font-size: 9px;
    color: $text-muted;
  }
}

@media(max-width: 600px) {
  .header {
    padding: 0 14px;
  }

  .profile-info,
  .header-actions > .icon-button:nth-child(2) {
    display: none;
  }

  .page-info h2 {
    font-size: 12px;
  }
}
</style>
