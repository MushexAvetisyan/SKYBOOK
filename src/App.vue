
<script setup>
import { ref } from 'vue'
import AppSidebar from './components/layout/AppSidebar.vue'
import AppHeader from './components/layout/AppHeader.vue'

const sidebarCollapsed = ref(false)
</script>

<template>
  <div
      class="app-layout"
      :class="{ 'sidebar-collapsed': sidebarCollapsed }"
  >
    <AppSidebar
        :collapsed="sidebarCollapsed"
        @toggle="sidebarCollapsed = !sidebarCollapsed"
    />

    <main class="main-content">
      <AppHeader />
      <router-view />
    </main>
  </div>
</template>

<style lang="scss" scoped>
@use './assets/styles/variables' as *;

.app-layout {
  min-height: 100vh;
  --sidebar-width: #{$sidebar-width};
}

.app-layout.sidebar-collapsed {
  --sidebar-width: 76px;
}

.main-content {
  margin-left: var(--sidebar-width);
  min-width: 0;
  min-height: 100vh;
  transition: margin-left 0.28s ease;
}

@media (max-width: 650px) {
  .app-layout {
    --sidebar-width: 76px;
  }
}
</style>
