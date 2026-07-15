import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { isAuthConfigured, loadConfig } from './config'
import AuthService from './services/auth.service'

const setup = async () => {
  const LOGOUT_ROUTE = '/logout'

  const config = await loadConfig()
  const authService = new AuthService(config)

  // Complete the OIDC callback pre-mount so the user and token are fully
  // resolved before any component is rendered. If the callback fails
  // (missing code, invalid state, EcoID error) restart the login flow
  // rather than leaving the user on a blank screen.
  if (globalThis.location.pathname === '/oidc-callback') {
    try {
      await authService.signInCallback()
    } catch (error) {
      console.error('OIDC callback failed; restarting login flow', error)
      authService.signInRedirect()
      return
    }
  }

  const user = await authService.getUser()

  if (!user && isAuthConfigured() && globalThis.location.pathname !== LOGOUT_ROUTE) {
    authService.signInRedirect()
    return
  }

  const app = createApp(App)
  app.use(router)
  app.provide('$auth', authService)
  app.provide('$user', user)
  app.mount('#app')
}

setup()
