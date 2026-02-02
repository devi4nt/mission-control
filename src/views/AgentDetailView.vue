<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'
import {
  statusColor,
  formatRelativeTime,
  priorityColor,
  AGENT_BG_CLASSES,
  AGENT_TEXT_CLASSES,
} from '@/lib/agents'

const route = useRoute()
const agentId = computed(() => route.params.agentId as string)

const { data: agent } = useConvexQuery(api.agents.get, () => ({
  agentId: agentId.value,
}))

const { data: tasks } = useConvexQuery(api.tasks.list, () => ({
  assignedTo: agentId.value,
}))

const { data: activities } = useConvexQuery(api.activity.list, () => ({
  agentId: agentId.value,
}))

const { data: findings } = useConvexQuery(api.findings.list, () => ({
  agentId: agentId.value,
}))

const taskStats = computed(() => {
  if (!tasks.value) return { total: 0, active: 0, done: 0 }
  return {
    total: tasks.value.length,
    active: tasks.value.filter((t) => t.status === 'in_progress').length,
    done: tasks.value.filter((t) => t.status === 'done').length,
  }
})
</script>

<template>
  <div class="p-4 md:p-6 max-w-4xl mx-auto pb-20 md:pb-6" v-if="agent">
    <!-- Agent header -->
    <div class="bg-white rounded-lg border border-border p-4 md:p-6 mb-4 md:mb-6">
      <div class="flex items-center gap-3 md:gap-4">
        <div
          class="w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center text-2xl md:text-3xl shrink-0"
          :class="AGENT_BG_CLASSES[agent.agentId]"
        >
          {{ agent.emoji }}
        </div>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2 md:gap-3">
            <h1 class="editorial-title text-xl md:text-2xl font-bold text-ink">{{ agent.name }}</h1>
            <span
              class="text-xs font-bold px-2 py-0.5 rounded"
              :class="AGENT_BG_CLASSES[agent.agentId] + ' ' + AGENT_TEXT_CLASSES[agent.agentId]"
            >
              {{ agent.type }}
            </span>
            <span class="flex items-center gap-1.5">
              <span class="inline-block w-2 h-2 rounded-full" :class="statusColor(agent.status)"></span>
              <span class="text-xs font-medium text-ink-muted uppercase">{{ agent.status }}</span>
            </span>
          </div>
          <p class="text-sm text-ink-muted mt-1">{{ agent.role }}</p>
          <p class="text-xs text-ink-muted/60 mt-1">Last active {{ formatRelativeTime(agent.lastHeartbeat) }}</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
        <div class="text-center">
          <div class="text-2xl font-bold text-ink">{{ taskStats.total }}</div>
          <div class="text-xs text-ink-muted mt-0.5">Total Tasks</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-agent-glitch">{{ taskStats.active }}</div>
          <div class="text-xs text-ink-muted mt-0.5">In Progress</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-agent-scout">{{ taskStats.done }}</div>
          <div class="text-xs text-ink-muted mt-0.5">Completed</div>
        </div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Tasks -->
      <div>
        <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3">Assigned Tasks</h2>
        <div class="space-y-2">
          <div
            v-for="task in tasks"
            :key="task._id"
            class="bg-white rounded-lg border border-border p-4"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-[10px] font-bold uppercase" :class="priorityColor(task.priority)">
                {{ task.priority }}
              </span>
              <span class="text-[10px] text-ink-muted capitalize px-2 py-0.5 rounded bg-cream-dark">
                {{ task.status.replace('_', ' ') }}
              </span>
            </div>
            <h3 class="text-sm font-semibold text-ink">{{ task.title }}</h3>
            <p class="text-xs text-ink-muted mt-1 line-clamp-2">{{ task.description }}</p>
          </div>
          <div v-if="!tasks?.length" class="text-center py-8 text-xs text-ink-muted/50">
            No tasks assigned
          </div>
        </div>
      </div>

      <!-- Activity -->
      <div>
        <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3">Recent Activity</h2>
        <div class="space-y-2">
          <div
            v-for="activity in activities"
            :key="activity._id"
            class="bg-white rounded-lg border border-border p-4"
          >
            <div class="flex items-center gap-2 mb-1">
              <span class="text-[10px] font-mono text-ink-muted bg-cream-dark rounded px-1.5 py-0.5 uppercase">
                {{ activity.action }}
              </span>
              <span class="text-[10px] text-ink-muted ml-auto">
                {{ formatRelativeTime(activity.createdAt) }}
              </span>
            </div>
            <p class="text-sm text-ink-light">{{ activity.summary }}</p>
          </div>
          <div v-if="!activities?.length" class="text-center py-8 text-xs text-ink-muted/50">
            No activity recorded
          </div>
        </div>
      </div>
    </div>

    <!-- Findings -->
    <div class="mt-6" v-if="findings?.length">
      <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3">Findings</h2>
      <div class="space-y-2">
        <div
          v-for="finding in findings"
          :key="finding._id"
          class="bg-white rounded-lg border border-border p-4"
        >
          <div class="flex items-center justify-between mb-1">
            <h3 class="text-sm font-semibold text-ink">{{ finding.title }}</h3>
            <span class="text-[10px] font-bold uppercase" :class="priorityColor(finding.priority)">
              {{ finding.priority }}
            </span>
          </div>
          <p class="text-xs text-ink-muted">{{ finding.what }}</p>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="p-6 text-center text-ink-muted">
    Loading agent...
  </div>
</template>
