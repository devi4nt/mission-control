<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useConvexQuery } from '@convex-vue/core'
import { api } from '../../convex/_generated/api'
import { statusColor, formatRelativeTime, AGENT_TEXT_CLASSES, AGENT_BG_CLASSES } from '@/lib/agents'

const router = useRouter()

const { data: agents } = useConvexQuery(api.agents.list, {})

const emit = defineEmits<{
  selectAgent: [agentId: string | null]
}>()

const props = defineProps<{
  selectedAgent: string | null
}>()
</script>

<template>
  <aside class="w-full md:w-64 shrink-0 md:border-r border-border bg-cream-dark/30 p-4 overflow-y-auto">
    <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-4">Squad</h2>

    <div class="space-y-2">
      <!-- All agents pill -->
      <button
        @click="emit('selectAgent', null)"
        class="w-full text-left px-3 py-2.5 md:py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px] md:min-h-0"
        :class="
          !props.selectedAgent
            ? 'bg-ink text-cream'
            : 'text-ink-muted hover:bg-cream-dark'
        "
      >
        All Agents
      </button>

      <!-- Agent cards -->
      <button
        v-for="agent in agents"
        :key="agent.agentId"
        @click="emit('selectAgent', agent.agentId)"
        class="w-full text-left p-3 rounded-lg border transition-all min-h-[44px]"
        :class="
          props.selectedAgent === agent.agentId
            ? `border-border-dark bg-white shadow-sm`
            : 'border-transparent hover:bg-cream-dark hover:border-border'
        "
      >
        <div class="flex items-start gap-3">
          <!-- Avatar -->
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
            :class="AGENT_BG_CLASSES[agent.agentId]"
          >
            {{ agent.emoji }}
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="font-semibold text-sm text-ink">{{ agent.name }}</span>
              <span
                class="text-[10px] font-bold px-1.5 py-0.5 rounded"
                :class="AGENT_BG_CLASSES[agent.agentId] + ' ' + AGENT_TEXT_CLASSES[agent.agentId]"
              >
                {{ agent.type }}
              </span>
            </div>
            <p class="text-xs text-ink-muted mt-0.5 truncate">{{ agent.role }}</p>
            <div class="flex items-center gap-1.5 mt-1.5">
              <span
                class="inline-block w-1.5 h-1.5 rounded-full"
                :class="statusColor(agent.status)"
              ></span>
              <span class="text-[10px] font-medium text-ink-muted uppercase">{{ agent.status }}</span>
              <span class="text-[10px] text-ink-muted/60 ml-auto">{{ formatRelativeTime(agent.lastHeartbeat) }}</span>
            </div>
            <button
              @click.stop="router.push(`/agent/${agent.agentId}`)"
              class="text-[10px] text-ink-muted hover:text-ink mt-1 underline underline-offset-2 min-h-[44px] md:min-h-0 flex items-center"
            >
              View details
            </button>
          </div>
        </div>
      </button>
    </div>
  </aside>
</template>
