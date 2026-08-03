<script lang="ts">
	import { usageRemaining } from '$lib/client/stores/usage';
	import { tierStore } from '$lib/client/stores/auth';
	import { derived } from 'svelte/store';

	const show = derived([usageRemaining, tierStore], ([$usageRemaining, $tierStore]) => {
		if ($tierStore !== 'free') return false;
		const remaining = $usageRemaining;
		const anyLow = remaining.brainstorm <= 4 || remaining.feedback <= 0 || remaining.search <= 1 || remaining.summarize <= 0;
		const anyZero = remaining.brainstorm === 0 || remaining.feedback === 0 || remaining.search === 0 || remaining.summarize === 0;
		return anyLow || anyZero;
	});
</script>

{#if $show}
<div class="relative flex items-center gap-2 px-3 py-2 bg-highlight/10 border border-highlight/30 rounded-lg animate-slide-up" role="alert">
	<svg class="w-5 h-5 text-highlight flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
		<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
	</svg>
	<div class="flex-1 min-w-0">
		<p class="text-sm font-medium text-ink">Kuota gratis hampir habis</p>
		<p class="text-xs text-margin/70 mt-0.5">Upgrade ke Premium untuk akses unlimited</p>
	</div>
	<a
		href="/settings/billing"
		class="px-3 py-1.5 text-sm font-medium text-ink bg-highlight rounded-lg hover:bg-highlight/90 transition-colors flex-shrink-0"
	>
		Upgrade
	</a>
	<button
		onclick={() => { localStorage.setItem('upgradeBannerDismissed', Date.now().toString()); }}
		class="p-1 text-margin/50 hover:text-margin transition-colors flex-shrink-0"
		aria-label="Tutup banner"
	>
		<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
		</svg>
	</button>
</div>
{/if}