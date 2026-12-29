
import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Terminology from '../views/Terminology.vue'
import Flashcards from '../views/Flashcards.vue'
import Notes from '../views/Notes.vue'

const Placeholder = {
    props: ['title'],
    template: `
    <div style="padding:32px">
      <h2 style="font-size:22px">{{ title }}</h2>
      <p style="color:#91a4ba;margin-top:12px">
        This section is under development.
        / Этот раздел находится в разработке.
      </p>
    </div>
  `
}

const routes = [
    { path: '/', component: Dashboard },
    { path: '/terminology', component: Terminology },
    { path: '/procedures', component: Placeholder, props: { title: 'Procedures / Процедуры' } },
    { path: '/flashcards', component: Flashcards },
    { path: '/notes', component: Notes },
    { path: '/references', component: Placeholder, props: { title: 'Reference Library / Справочники' } },
    { path: '/photos', component: Placeholder, props: { title: 'Photo Library / Фотографии' } },
    { path: '/pdf-library', component: Placeholder, props: { title: 'PDF Library / PDF книги' } },
    { path: '/settings', component: Placeholder, props: { title: 'Settings / Настройки' } }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

export default router
