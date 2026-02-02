<script setup lang="ts">
import { ref, provide } from 'vue'
import TopBar from '@/components/TopBar.vue'
import AppNav from '@/components/AppNav.vue'
import MobileNav from '@/components/MobileNav.vue'

const activePanel = ref('tasks')

provide('activePanel', activePanel)
</script>

<template>
  <div class="min-h-screen bg-cream">
    <TopBar />
    <AppNav />
    <router-view :activePanel="activePanel" @update:activePanel="activePanel = $event" />
    <MobileNav :activePanel="activePanel" @update:activePanel="activePanel = $event" />
    <!-- Spacer for mobile bottom nav -->
    <div class="h-14 md:hidden"></div>
  </div>
</template>
