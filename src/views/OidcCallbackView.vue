<template>
  <p>Loading...</p>
</template>

<script setup lang="ts">
import { onBeforeMount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// The OIDC callback (token exchange and credential storage) is handled in
// main.ts before the app mounts, so by the time this component renders we
// only need to navigate to the app root.
onBeforeMount(() => {
  router.replace('/')
})
</script>
