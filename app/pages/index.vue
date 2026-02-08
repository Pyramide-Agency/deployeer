<script setup lang="ts">
const { data: stats } = await useFetch('/api/stats')
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-white">Dashboard</h1>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg">
        <h3 class="text-zinc-400 font-medium">Total Projects</h3>
        <p class="text-3xl font-bold text-white mt-2">{{ stats?.projectsCount || 0 }}</p>
      </div>
      <div class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg">
        <h3 class="text-zinc-400 font-medium">Total Deployments</h3>
        <p class="text-3xl font-bold text-white mt-2">{{ stats?.deploymentsCount || 0 }}</p>
      </div>
      <div class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg">
        <h3 class="text-zinc-400 font-medium">System Status</h3>
        <p class="text-3xl font-bold text-emerald-400 mt-2">Active</p>
      </div>
    </div>

    <div class="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
      <div class="p-6 border-b border-zinc-800">
        <h2 class="text-xl font-bold text-white">Recent Activity</h2>
      </div>
      <div class="p-6">
        <div v-if="stats?.recentDeployments.length === 0" class="text-zinc-500">No recent activity.</div>
        <ul v-else class="space-y-4">
          <li v-for="deployment in stats.recentDeployments" :key="deployment.id" class="flex items-center justify-between">
             <div>
                <p class="text-white font-medium">{{ deployment.projectName }}</p>
                <p class="text-sm text-zinc-500">{{ new Date(deployment.createdAt).toLocaleString() }}</p>
             </div>
             <span :class="{
               'text-emerald-400': deployment.status === 'success',
               'text-red-400': deployment.status === 'failed',
               'text-yellow-400': deployment.status === 'building',
               'text-zinc-400': deployment.status === 'pending'
             }" class="capitalize">{{ deployment.status }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
