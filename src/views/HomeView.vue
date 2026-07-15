<template>
  <main>
    <header>
      <h1>Assist App</h1>
      <div id="assist-container"></div>
    </header>
    <p v-if="user">
      Signed in as <strong>{{ displayName }}</strong>
      <span v-if="email"> ({{ email }})</span>
    </p>
    <p v-else>Not signed in — EcoID client not configured yet.</p>
    <router-link to="/logout">Log out</router-link>
  </main>
</template>

<script setup lang="ts">
import { computed, inject, onMounted } from 'vue'
import type { User } from 'oidc-client-ts'
import { loadAssist } from '../services/assist-embed'

const user: User | null | undefined = inject('$user')

onMounted(() => {
  loadAssist('#assist-container')
})

const displayName = computed(
  () => user?.profile?.name ?? user?.profile?.preferred_username ?? 'unknown user',
)
const email = computed(() => user?.profile?.email)
</script>

<style scoped>
main {
  padding: 24px;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
