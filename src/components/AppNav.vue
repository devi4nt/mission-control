<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = [
  { name: 'Dashboard', path: '/', icon: '/' },
  { name: 'Findings', path: '/findings', icon: '/' },
  { name: 'Documents', path: '/documents', icon: '/' },
]
</script>

<template>
  <!-- Hidden on mobile; mobile uses MobileNav bottom tabs instead -->
  <nav class="hidden md:block border-b border-border bg-cream-dark/50 px-6">
    <div class="flex items-center gap-0">
      <router-link
        v-for="tab in tabs"
        :key="tab.path"
        :to="tab.path"
        class="px-4 py-2.5 text-sm font-medium transition-colors relative"
        :class="
          route.path === tab.path
            ? 'text-ink after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-ink'
            : 'text-ink-muted hover:text-ink'
        "
      >
        {{ tab.name }}
      </router-link>
    </div>
  </nav>
</template>
