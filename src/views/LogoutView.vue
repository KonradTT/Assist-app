<template>
  <p>Logging out...</p>
</template>

<script setup lang="ts">
import { inject } from 'vue'
import type AuthService from '../services/auth.service'

const $auth: AuthService | undefined = inject('$auth')

try {
  $auth?.logout()
} catch (error) {
  console.log(error)
}
</script>
