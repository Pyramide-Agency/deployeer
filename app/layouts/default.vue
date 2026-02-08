<template>
  <div class="flex h-screen bg-zinc-950 text-foreground">
    <AppSidebar />
    <main class="flex-1 overflow-auto bg-zinc-950 p-8">
      <slot />
    </main>
  </div>
</template>
