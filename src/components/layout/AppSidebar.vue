
<script setup>
import { useRoute, useRouter } from 'vue-router'
import {
  LayoutDashboard,
  Languages,
  ClipboardList,
  Layers,
  NotebookPen,
  BookOpen,
  Images,
  FileText,
  Settings,
  Plane,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'

defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle'])

const route = useRoute()
const router = useRouter()

const navigation = [
  {
    title: 'LEARNING CENTER / ОБУЧЕНИЕ',
    items: [
      { name: 'Dashboard / Главная', path: '/', icon: LayoutDashboard },
      { name: 'Terminology / Термины', path: '/terminology', icon: Languages },
      { name: 'Procedures / Процедуры', path: '/procedures', icon: ClipboardList },
      { name: 'Flashcards / Карточки', path: '/flashcards', icon: Layers },
      { name: 'Notes / Заметки', path: '/notes', icon: NotebookPen }
    ]
  },
  {
    title: 'KNOWLEDGE BASE / БИБЛИОТЕКА',
    items: [
      { name: 'References / Справочники', path: '/references', icon: BookOpen },
      { name: 'Photos / Фотографии', path: '/photos', icon: Images },
      { name: 'PDF Library / PDF книги', path: '/pdf-library', icon: FileText }
    ]
  }
]

function navigate(path) {
  router.push(path)
}
</script>

<template>
  <aside class="sidebar" :class="{ collapsed }">

    <div class="brand">
      <div class="brand-icon">
        <Plane :size="24" />
      </div>

      <div v-if="!collapsed" class="brand-info">
        <strong>SKYBOOK</strong>
        <span>AVIATION KNOWLEDGE</span>
      </div>

      <button
          class="collapse-btn"
          :title="collapsed ? 'Open sidebar' : 'Collapse sidebar'"
          @click="emit('toggle')"
      >
        <component
            :is="collapsed ? ChevronRight : ChevronLeft"
            :size="19"
        />
      </button>
    </div>

    <div class="nav-content">
      <div
          v-for="group in navigation"
          :key="group.title"
          class="nav-group"
      >
        <p v-if="!collapsed" class="nav-title">
          {{ group.title }}
        </p>

        <button
            v-for="item in group.items"
            :key="item.path"
            class="nav-item"
            :class="{ active: route.path === item.path }"
            :title="collapsed ? item.name : ''"
            @click="navigate(item.path)"
        >
          <component :is="item.icon" :size="19" />
          <span v-if="!collapsed">{{ item.name }}</span>
        </button>
      </div>
    </div>

    <div class="sidebar-bottom">
      <button
          class="nav-item"
          :class="{ active: route.path === '/settings' }"
          :title="collapsed ? 'Settings / Настройки' : ''"
          @click="navigate('/settings')"
      >
        <Settings :size="19" />
        <span v-if="!collapsed">Settings / Настройки</span>
      </button>

      <div v-if="!collapsed" class="sidebar-footer">
        <span class="status-dot"></span>
        OFFLINE READY
        <small>SKYBOOK v1.0</small>
      </div>
    </div>

  </aside>
</template>

<style scoped lang="scss">
@use '../../assets/styles/variables' as *;

.sidebar {
  width: $sidebar-width;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  background: $bg-secondary;
  border-right: 1px solid $border;
  display: flex;
  flex-direction: column;
  z-index: 20;
  transition: width 0.28s ease;
  overflow: hidden;

  &.collapsed {
    width: 76px;

    .brand {
      padding: 0 10px;
      justify-content: center;
      gap: 0;
    }

    .brand-icon {
      width: 43px;
      height: 43px;
    }

    .collapse-btn {
      position: absolute;
      right: 5px;
      top: 8px;
      width: 20px;
      height: 20px;
      opacity: 0;
    }

    .brand:hover .collapse-btn,
    .collapse-btn:focus-visible {
      opacity: 1;
      background: $bg-hover;
    }

    .nav-item {
      justify-content: center;
      padding: 0;
    }

    .nav-content {
      padding-left: 9px;
      padding-right: 9px;
    }

    .sidebar-bottom {
      padding-left: 9px;
      padding-right: 9px;
    }
  }
}

.brand {
  height: 88px;
  min-height: 88px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid $border;
  position: relative;
}

.brand-icon {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  border-radius: 13px;
  background: rgba(69, 169, 232, .13);
  color: $accent-light;
  display: grid;
  place-items: center;
}

.brand-info {
  display: flex;
  flex-direction: column;
  gap: 4px;

  strong {
    font-size: 22px;
    letter-spacing: 2px;
  }

  span {
    color: $text-muted;
    font-size: 12px;
    letter-spacing: 1.2px;
    white-space: nowrap;
  }
}

.collapse-btn {
  margin-left: auto;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: $text-secondary;
  transition: $transition;

  &:hover {
    background: $bg-hover;
    color: $accent-light;
  }
}

.nav-content {
  flex: 1;
  overflow-y: auto;
  padding: 22px 12px;
}

.nav-group {
  margin-bottom: 30px;
}

.nav-title {
  color: $text-muted;
  font-size: 12px;
  letter-spacing: 1.1px;
  padding: 0 10px;
  margin-bottom: 13px;
  white-space: nowrap;
}

.nav-item {
  width: 100%;
  min-height: 43px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  margin-bottom: 5px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: $text-secondary;
  font-size: 12px;
  text-align: left;
  transition: $transition;

  span {
    white-space: nowrap;
    font-size: 13px;
  }

  &:hover {
    background: $bg-hover;
    color: $text-primary;
  }

  &.active {
    background: rgba(69, 169, 232, .12);
    border-color: rgba(69, 169, 232, .16);
    color: $accent-light;
  }
}

.sidebar-bottom {
  padding: 14px 12px;
  border-top: 1px solid $border;
}

.sidebar-footer {
  padding: 20px 10px 5px;
  font-size: 12px;
  color: $text-muted;
  letter-spacing: 1px;

  small {
    display: block;
    margin-top: 8px;
    font-size: 12px;
  }
}

.status-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  background: #43cf91;
  border-radius: 50%;
  margin-right: 6px;
}

@media(max-width: 650px) {
  .sidebar {
    width: 76px;

    .brand {
      padding: 0 10px;
      justify-content: center;
    }

    .brand-info,
    .nav-title,
    .nav-item span,
    .sidebar-footer {
      display: none;
    }

    .nav-item {
      justify-content: center;
      padding: 0;
    }

    .nav-content {
      padding-left: 9px;
      padding-right: 9px;
    }

    .sidebar-bottom {
      padding-left: 9px;
      padding-right: 9px;
    }

    .collapse-btn {
      display: none;
    }
  }
}
</style>
