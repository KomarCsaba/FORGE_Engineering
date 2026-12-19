<template>
  <div class="min-h-screen flex flex-col bg-[#17191C] text-[#F5F5F2]">
    <UiForgePreviewBanner />
    <LayoutForgeHeader />
    <main id="main-content" class="flex-1">
      <slot />
    </main>
    <LayoutForgeFooter />
  </div>
</template>
