import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import OidcCallbackView from '../views/OidcCallbackView.vue'
import LogoutView from '../views/LogoutView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/oidc-callback', name: 'oidc-callback', component: OidcCallbackView },
    { path: '/logout', name: 'logout', component: LogoutView },
  ],
})

export default router
