<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isLoading = ref(false)

const form = ref({
  name: '',
  type: 'git', // 'git' | 'local'
  path: '',
  repoUrl: '',
  branch: 'main',
  buildCommand: 'npm run build',
  startCommand: 'npm start',
  domain: '',
  port: 3000,
  env: {}
})

const submit = async () => {
  isLoading.value = true
  try {
    const { data, error } = await useFetch('/api/projects', {
      method: 'POST',
      body: {
          ...form.value,
          // Use path for both types if local, or use generated path for git?
          // For git, path is where to clone. For local, path is existing.
          path: form.value.type === 'git' ? `./projects/${form.value.name}` : form.value.path
      }
    })
    
    if (error.value) {
      alert(error.value.message)
    } else {
      router.push('/projects')
    }
  } catch (e: any) {
    alert(e.message)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-white">Add Project</h1>
    </div>

    <div class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg space-y-6">
      
      <!-- Type Selection -->
      <div class="flex space-x-4 mb-4">
        <button 
          @click="form.type = 'git'"
          :class="[
            'px-4 py-2 rounded-md font-medium transition-colors',
            form.type === 'git' ? 'bg-white text-zinc-900' : 'bg-zinc-800 text-zinc-400 hover:text-white'
          ]"
        >
          Git Repository
        </button>
        <button 
          @click="form.type = 'local'"
          :class="[
            'px-4 py-2 rounded-md font-medium transition-colors',
            form.type === 'local' ? 'bg-white text-zinc-900' : 'bg-zinc-800 text-zinc-400 hover:text-white'
          ]"
        >
          Local Path
        </button>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-zinc-400 mb-1">Project Name</label>
          <input v-model="form.name" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="my-app" />
        </div>

        <div v-if="form.type === 'git'">
          <label class="block text-sm font-medium text-zinc-400 mb-1">Repository URL</label>
          <input v-model="form.repoUrl" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="https://github.com/user/repo.git" />
        </div>

        <div v-if="form.type === 'local'">
          <label class="block text-sm font-medium text-zinc-400 mb-1">Absolute Path</label>
          <input v-model="form.path" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="/var/www/my-app" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div v-if="form.type === 'git'">
            <label class="block text-sm font-medium text-zinc-400 mb-1">Branch</label>
            <input v-model="form.branch" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="main" />
          </div>
           <div>
            <label class="block text-sm font-medium text-zinc-400 mb-1">Port</label>
            <input v-model="form.port" type="number" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="3000" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-zinc-400 mb-1">Build Command</label>
            <input v-model="form.buildCommand" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="npm run build" />
          </div>
          <div>
            <label class="block text-sm font-medium text-zinc-400 mb-1">Start Command</label>
            <input v-model="form.startCommand" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="npm start" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-zinc-400 mb-1">Domain (Optional)</label>
          <input v-model="form.domain" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="example.com" />
        </div>

        <div class="pt-4 flex justify-end">
          <button 
            @click="submit" 
            :disabled="isLoading || !form.name || (form.type === 'git' && !form.repoUrl) || (form.type === 'local' && !form.path)"
            class="bg-white text-zinc-900 px-6 py-2 rounded-md font-medium hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isLoading ? 'Creating...' : 'Create Project' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
