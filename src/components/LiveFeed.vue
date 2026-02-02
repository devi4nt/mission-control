<script setup lang="ts">
import { ref, computed } from 'vue'
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'
import { formatRelativeTime, AGENT_BG_CLASSES, AGENT_TEXT_CLASSES } from '@/lib/agents'

const props = defineProps<{
  selectedAgent: string | null
}>()

const { data: activities } = useConvexQuery(api.activity.list, {})
const { data: agents } = useConvexQuery(api.agents.list, {})

const activeFilter = ref<string | null>(null)

const filters = [
  { id: null, label: 'All' },
  { id: 'task_created', label: 'Tasks' },
  { id: 'comment', label: 'Comments' },
  { id: 'finding', label: 'Findings' },
  { id: 'status_change', label: 'Status' },
]

const getAgent = (agentId: string) => agents.value?.find((a) => a.agentId === agentId)

const filteredActivities = computed(() => {
  if (!activities.value) return []
  let items = activities.value
  if (props.selectedAgent) {
    items = items.filter((a) => a.agentId === props.selectedAgent)
  }
  if (activeFilter.value) {
    items = items.filter((a) => a.action === activeFilter.value)
  }
  return items
})

const actionIcon = (action: string) => {
  switch (action) {
    case 'task_created': return '+'
    case 'task_assigned': return '>'
    case 'comment': return '#'
    case 'finding': return '!'
    case 'status_change': return '~'
    case 'heartbeat': return '*'
    default: return '-'
  }
}
</script>

<template>
  <aside class="w-full md:w-80 shrink-0 md:border-l border-border bg-cream-dark/30 flex flex-col overflow-hidden">
    <div class="p-4 border-b border-border">
      <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3">Live Feed</h2>

      <!-- Filter tabs -->
      <div class="flex flex-wrap gap-1">
        <button
          v-for="filter in filters"
          :key="filter.id ?? 'all'"
          @click="activeFilter = filter.id"
          class="px-2.5 py-1.5 md:px-2 md:py-1 rounded text-[11px] md:text-[10px] font-medium transition-colors min-h-[36px] md:min-h-0"
          :class="
            activeFilter === filter.id
              ? 'bg-ink text-cream'
              : 'text-ink-muted hover:bg-cream-dark'
          "
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <!-- Activity list -->
    <div class="flex-1 overflow-y-auto p-4 space-y-3">
      <div
        v-for="activity in filteredActivities"
        :key="activity._id"
        class="flex gap-3 group"
      >
        <!-- Agent avatar -->
        <div
          v-if="getAgent(activity.agentId)"
          class="w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5"
          :class="AGENT_BG_CLASSES[activity.agentId]"
        >
          {{ getAgent(activity.agentId)?.emoji }}
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span
              class="text-xs font-semibold"
              :class="AGENT_TEXT_CLASSES[activity.agentId]"
            >
              {{ getAgent(activity.agentId)?.name ?? activity.agentId }}
            </span>
            <span class="text-[10px] font-mono text-ink-muted/50 bg-cream-dark rounded px-1">
              {{ actionIcon(activity.action) }}
            </span>
          </div>
          <p class="text-xs text-ink-light leading-relaxed mt-0.5">
            {{ activity.summary }}
          </p>
          <span class="text-[10px] text-ink-muted/60 mt-1 block">
            {{ formatRelativeTime(activity.createdAt) }}
          </span>
        </div>
      </div>

      <div
        v-if="!filteredActivities.length"
        class="text-center py-12 text-xs text-ink-muted/50"
      >
        No activity yet
      </div>
    </div>
  </aside>
</template>
