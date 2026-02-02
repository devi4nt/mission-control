import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
    },
    {
      path: '/findings',
      name: 'findings',
      component: () => import('@/views/FindingsView.vue'),
    },
    {
      path: '/documents',
      name: 'documents',
      component: () => import('@/views/DocumentsView.vue'),
    },
    {
      path: '/agent/:agentId',
      name: 'agent-detail',
      component: () => import('@/views/AgentDetailView.vue'),
    },
  ],
})

export default router
