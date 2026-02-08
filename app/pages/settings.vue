<script setup lang="ts">
import { ref } from 'vue'

const isLoading = ref(false)
const settings = ref({
  githubToken: '',
  adminEmail: '',
  sshPublicKey: '',
  defaultProjectDir: ''
})

const loadSettings = async () => {
    const { data } = await useFetch('/api/settings')
    if (data.value?.settings) {
        settings.value = { ...settings.value, ...data.value.settings }
    }
}

const saveSettings = async () => {
    isLoading.value = true
    try {
        await useFetch('/api/settings', {
            method: 'POST',
            body: settings.value
        })
        alert('Settings saved!')
    } catch (e: any) {
        alert(e.message)
    } finally {
        isLoading.value = false
    }
}

// Generate SSH Key functionality?
// For now manually entered.
// Or we can display the server's SSH key if we fetch it.

loadSettings()
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-white">Settings</h1>
    </div>

    <div class="bg-zinc-900 border border-zinc-800 p-6 rounded-lg space-y-6">
       <div>
         <label class="block text-sm font-medium text-zinc-400 mb-1">Github Personal Access Token</label>
         <input v-model="settings.githubToken" type="password" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="ghp_..." />
         <p class="text-xs text-zinc-500 mt-1">Used for cloning private repositories.</p>
       </div>

       <div>
         <label class="block text-sm font-medium text-zinc-400 mb-1">Admin Email</label>
         <input v-model="settings.adminEmail" type="email" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="admin@example.com" />
         <p class="text-xs text-zinc-500 mt-1">Used for SSL certificate registration (Certbot).</p>
       </div>
       
       <div>
         <label class="block text-sm font-medium text-zinc-400 mb-1">Default Project Directory</label>
         <input v-model="settings.defaultProjectDir" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600" placeholder="/var/www/deployeer/projects" />
         <p class="text-xs text-zinc-500 mt-1">Base directory where new Git projects will be cloned if no path is specified.</p>
       </div>

       <div>
         <label class="block text-sm font-medium text-zinc-400 mb-1">Server SSH Public Key</label>
         <textarea v-model="settings.sshPublicKey" class="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-zinc-600 font-mono text-xs h-24 resize-none" readonly placeholder="Loading..."></textarea>
         <p class="text-xs text-zinc-500 mt-1">Add this key to your GitHub/GitLab account for SSH access on this server.</p>
       </div>

       <div class="pt-4 flex justify-end">
          <button 
            @click="saveSettings" 
            :disabled="isLoading"
            class="bg-white text-zinc-900 px-6 py-2 rounded-md font-medium hover:bg-zinc-200 disabled:opacity-50"
          >
            {{ isLoading ? 'Saving...' : 'Save Settings' }}
          </button>
       </div>
    </div>
  </div>
</template>
