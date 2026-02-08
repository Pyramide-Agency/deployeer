<script setup lang="ts">
import { Plus, Folder, GitBranch, Globe } from 'lucide-vue-next'
const { data: projects } = await useFetch('/api/projects')

// Function to handle showing add project modal (to be implemented)
const showAddModal = ref(false)
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-white">Projects</h1>
      <NuxtLink to="/projects/new" class="bg-white text-zinc-900 px-4 py-2 rounded-md font-medium hover:bg-zinc-200 flex items-center gap-2">
        <Plus class="w-4 h-4" />
        Add Project
      </NuxtLink>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <NuxtLink 
        v-for="project in projects?.projects" 
        :key="project.id" 
        :to="`/projects/${project.id}`"
        class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg hover:border-zinc-700 transition-colors group"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="p-2 bg-zinc-800 rounded-md text-white group-hover:bg-zinc-700 transition-colors">
            <Folder class="w-6 h-6" />
          </div>
          <span class="text-xs font-mono text-zinc-500 bg-zinc-950 px-2 py-1 rounded">{{ project.type }}</span>
        </div>
        <h3 class="text-xl font-bold text-white mb-2">{{ project.name }}</h3>
        <p class="text-zinc-400 text-sm truncate mb-4">{{ project.path }}</p>
        
        <div class="flex items-center gap-4 text-sm text-zinc-500">
          <div v-if="project.repoUrl" class="flex items-center gap-1">
            <GitBranch class="w-3 h-3" />
            <span>{{ project.branch }}</span>
          </div>
          <div v-if="project.domain" class="flex items-center gap-1">
             <Globe class="w-3 h-3" />
             <span>{{ project.domain }}</span>
          </div>
        </div>
      </NuxtLink>

      <!-- Empty state -->
      <NuxtLink to="/projects/new" v-if="projects?.projects.length === 0" class="border border-dashed border-zinc-800 rounded-lg p-6 flex flex-col items-center justify-center text-zinc-500 hover:border-zinc-700 hover:text-zinc-400 hover:bg-zinc-900/50 transition-all cursor-pointer min-h-[200px]">
         <Plus class="w-8 h-8 mb-2" />
         <span class="font-medium">Create your first project</span>
      </NuxtLink>
    </div>
  </div>
</template>
