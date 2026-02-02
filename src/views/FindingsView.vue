<script setup lang="ts">
import { ref, computed } from 'vue'
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'
import {
  formatRelativeTime,
  priorityColor,
  AGENT_BG_CLASSES,
  AGENT_TEXT_CLASSES,
} from '@/lib/agents'

const { data: findings } = useConvexQuery(api.findings.list, {})
const { data: agents } = useConvexQuery(api.agents.list, {})

const statusFilter = ref<string | null>(null)
const agentFilter = ref<string | null>(null)

const getAgent = (agentId: string) => agents.value?.find((a) => a.agentId === agentId)

const statuses = [
  { id: null, label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'reviewed', label: 'Reviewed' },
  { id: 'actioned', label: 'Actioned' },
  { id: 'dismissed', label: 'Dismissed' },
]

const filtered = computed(() => {
  if (!findings.value) return []
  let items = [...findings.value]
  if (statusFilter.value) items = items.filter((f) => f.status === statusFilter.value)
  if (agentFilter.value) items = items.filter((f) => f.agentId === agentFilter.value)
  return items.sort((a, b) => b.createdAt - a.createdAt)
})

const statusBadge = (status: string) => {
  switch (status) {
    case 'new': return 'bg-agent-glitch/10 text-agent-glitch'
    case 'reviewed': return 'bg-agent-recon/10 text-agent-recon'
    case 'actioned': return 'bg-agent-scout/10 text-agent-scout'
    case 'dismissed': return 'bg-cream-dark text-ink-muted'
    default: return 'bg-cream-dark text-ink-muted'
  }
}
</script>

<template>
  <div class="p-4 md:p-6 max-w-6xl mx-auto pb-20 md:pb-6">
    <div class="flex items-center justify-between mb-4 md:mb-6">
      <div>
        <h1 class="editorial-title text-xl md:text-2xl font-bold text-ink">Findings</h1>
        <p class="text-sm text-ink-muted mt-1 hidden sm:block">Intelligence gathered by the squad</p>
      </div>
      <span class="text-xs text-ink-muted bg-cream-dark px-2 py-1 rounded-full">
        {{ filtered.length }} finding{{ filtered.length !== 1 ? 's' : '' }}
      </span>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4 md:mb-6">
      <div class="flex flex-wrap gap-1">
        <button
          v-for="s in statuses"
          :key="s.id ?? 'all'"
          @click="statusFilter = s.id"
          class="px-3 py-2 md:py-1.5 rounded text-xs font-medium transition-colors min-h-[36px] md:min-h-0"
          :class="
            statusFilter === s.id
              ? 'bg-ink text-cream'
              : 'text-ink-muted hover:bg-cream-dark border border-border'
          "
        >
          {{ s.label }}
        </button>
      </div>
      <div class="flex flex-wrap gap-1">
        <button
          @click="agentFilter = null"
          class="px-2 py-1.5 md:py-1 rounded text-[10px] font-medium transition-colors min-h-[36px] md:min-h-0"
          :class="!agentFilter ? 'bg-ink text-cream' : 'text-ink-muted hover:bg-cream-dark'"
        >
          All Agents
        </button>
        <button
          v-for="agent in agents"
          :key="agent.agentId"
          @click="agentFilter = agent.agentId"
          class="px-2 py-1.5 md:py-1 rounded text-[10px] font-medium transition-colors flex items-center gap-1 min-h-[36px] md:min-h-0"
          :class="
            agentFilter === agent.agentId
              ? AGENT_BG_CLASSES[agent.agentId] + ' ' + AGENT_TEXT_CLASSES[agent.agentId]
              : 'text-ink-muted hover:bg-cream-dark'
          "
        >
          <span>{{ agent.emoji }}</span>
          <span class="hidden sm:inline">{{ agent.name }}</span>
        </button>
      </div>
    </div>

    <!-- Findings grid -->
    <div class="grid gap-4">
      <div
        v-for="finding in filtered"
        :key="finding._id"
        class="bg-white rounded-lg border border-border p-4 md:p-5 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center gap-3">
            <div
              v-if="getAgent(finding.agentId)"
              class="w-8 h-8 rounded-full flex items-center justify-center"
              :class="AGENT_BG_CLASSES[finding.agentId]"
            >
              {{ getAgent(finding.agentId)?.emoji }}
            </div>
            <div>
              <h3 class="font-semibold text-ink">{{ finding.title }}</h3>
              <div class="flex items-center gap-2 mt-0.5">
                <span class="text-xs" :class="AGENT_TEXT_CLASSES[finding.agentId]">
                  {{ getAgent(finding.agentId)?.name }}
                </span>
                <span class="text-[10px] text-ink-muted">{{ formatRelativeTime(finding.createdAt) }}</span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span
              class="text-[10px] font-bold uppercase"
              :class="priorityColor(finding.priority)"
            >
              {{ finding.priority }}
            </span>
            <span
              class="text-[10px] font-medium px-2 py-0.5 rounded-full capitalize"
              :class="statusBadge(finding.status)"
            >
              {{ finding.status }}
            </span>
          </div>
        </div>

        <div class="grid gap-3 text-sm">
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">What</span>
            <p class="text-ink-light mt-0.5">{{ finding.what }}</p>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Why it matters</span>
            <p class="text-ink-light mt-0.5">{{ finding.whyItMatters }}</p>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Suggested action</span>
            <p class="text-ink-light mt-0.5">{{ finding.suggestedAction }}</p>
          </div>
        </div>

        <div class="flex items-center gap-3 mt-4 pt-3 border-t border-border/50">
          <div class="flex flex-wrap gap-1">
            <span
              v-for="tag in finding.tags"
              :key="tag"
              class="text-[10px] px-1.5 py-0.5 rounded bg-cream-dark text-ink-muted"
            >
              {{ tag }}
            </span>
          </div>
          <div class="ml-auto flex items-center gap-1 text-[10px] text-ink-muted">
            <span>Confidence:</span>
            <span class="font-semibold capitalize">{{ finding.confidence }}</span>
          </div>
        </div>
      </div>

      <div
        v-if="!filtered.length"
        class="text-center py-16 text-ink-muted"
      >
        No findings match your filters
      </div>
    </div>
  </div>
</template>
