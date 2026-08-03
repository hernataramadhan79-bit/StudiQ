<script lang="ts">
	import { toastStore, dismissToast } from '$lib/client/stores/toast';
	import { onMount } from 'svelte';
</script>

<div
	class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
	aria-live="polite"
	aria-label="Notifikasi"
>
	{#each $toastStore as toast}
	<div
		class="pointer-events-auto flex items-start gap-3 px-4 py-3 min-w-[280px] max-w-[400px] rounded-xl shadow-lg animate-slide-up
			{toast.type === 'success' ? 'bg-correct text-paper' : ''}
			{toast.type === 'error' ? 'bg-alert text-paper' : ''}
			{toast.type === 'warning' ? 'bg-highlight text-ink' : ''}
			{toast.type === 'info' ? 'bg-margin text-paper' : ''}
		"
		role="alert"
	>
		<div class="flex-1 text-sm">
			{toast.message}
		</div>
		<button
			on:click={() => dismissToast(toast.id)}
			class="p-1 opacity-70 hover:opacity-100 transition-opacity flex-shrink-0"
			aria-label="Tutup"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
			</svg>
		</button>
	</div>
	{/each}
</div>