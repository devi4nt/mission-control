<script setup lang="ts">
import { computed } from 'vue'
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'
import { formatRelativeTime, AGENT_BG_CLASSES, AGENT_TEXT_CLASSES } from '@/lib/agents'

const { data: documents } = useConvexQuery(api.documents.list, {})
const { data: agents } = useConvexQuery(api.agents.list, {})

const getAgent = (agentId: string) => agents.value?.find((a) => a.agentId === agentId)

const sorted = computed(() => {
  if (!documents.value) return []
  return [...documents.value].sort((a, b) => b.updatedAt - a.updatedAt)
})
</script>

<template>
  <div class="p-4 md:p-6 max-w-6xl mx-auto pb-20 md:pb-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="editorial-title text-2xl font-bold text-ink">Documents</h1>
        <p class="text-sm text-ink-muted mt-1">Shared deliverables and drafts</p>
      </div>
      <span class="text-xs text-ink-muted bg-cream-dark px-2 py-1 rounded-full">
        {{ sorted.length }} document{{ sorted.length !== 1 ? 's' : '' }}
      </span>
    </div>

    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3" v-if="sorted.length">
      <div
        v-for="doc in sorted"
        :key="doc._id"
        class="bg-white rounded-lg border border-border p-5 hover:shadow-md transition-shadow cursor-pointer"
      >
        <div class="flex items-center gap-2 mb-3">
          <div
            v-if="getAgent(doc.agentId)"
            class="w-6 h-6 rounded-full flex items-center justify-center text-xs"
            :class="AGENT_BG_CLASSES[doc.agentId]"
          >
            {{ getAgent(doc.agentId)?.emoji }}
          </div>
          <span class="text-xs font-medium" :class="AGENT_TEXT_CLASSES[doc.agentId]">
            {{ getAgent(doc.agentId)?.name }}
          </span>
          <span class="text-[10px] text-ink-muted ml-auto">{{ formatRelativeTime(doc.updatedAt) }}</span>
        </div>

        <h3 class="font-semibold text-ink mb-2">{{ doc.title }}</h3>
        <p class="text-xs text-ink-muted leading-relaxed line-clamp-3">{{ doc.content }}</p>

        <div class="flex flex-wrap gap-1 mt-3" v-if="doc.tags.length">
          <span
            v-for="tag in doc.tags"
            :key="tag"
            class="text-[10px] px-1.5 py-0.5 rounded bg-cream-dark text-ink-muted"
          >
            {{ tag }}
          </span>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-16">
      <p class="text-ink-muted">No documents yet</p>
      <p class="text-xs text-ink-muted/60 mt-1">Documents created by agents will appear here</p>
    </div>
  </div>
</template>
