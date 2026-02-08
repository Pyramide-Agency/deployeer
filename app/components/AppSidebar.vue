<script setup lang="ts">
import { Home, FolderGit2, Settings, Terminal, Server } from 'lucide-vue-next'

const links = [
  { name: 'Dashboard', path: '/', icon: Home },
  { name: 'Projects', path: '/projects', icon: FolderGit2 },
  { name: 'Nginx Editor', path: '/nginx', icon: Server },
  { name: 'Logs', path: '/logs', icon: Terminal },
  { name: 'Settings', path: '/settings', icon: Settings },
]
</script>

<template>
  <div class="h-screen w-64 bg-zinc-900 text-white flex flex-col border-r border-zinc-800">
    <div class="p-6">
      <h1 class="text-2xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">Deployeer</h1>
    </div>
    <nav class="flex-1 px-4 space-y-2">
      <NuxtLink 
        v-for="link in links" 
        :key="link.path" 
        :to="link.path"
        class="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
        active-class="bg-zinc-800 text-white"
      >
        <component :is="link.icon" class="w-5 h-5" />
        <span>{{ link.name }}</span>
      </NuxtLink>
    </nav>
    <div class="p-4 border-t border-zinc-800">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
          <span class="text-xs font-bold">A</span>
        </div>
        <div>
          <p class="text-sm font-medium">Admin</p>
          <p class="text-xs text-zinc-500">Server Manager</p>
        </div>
      </div>
    </div>
  </div>
</template>
