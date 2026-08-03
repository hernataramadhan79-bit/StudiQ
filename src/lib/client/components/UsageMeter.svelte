<script lang="ts">
	import { usageRemaining } from '$lib/client/stores/usage';
	import { tierStore } from '$lib/client/stores/auth';

	let showDetails = false;
</script>

<div class="relative">
	<button
		on:click={() => showDetails = !showDetails}
		class="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-margin/10 focus-ring"
		aria-expanded={showDetails}
		aria-haspopup="true"
	>
		<svg class="w-5 h-5 text-margin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
		</svg>
		<span class="text-sm font-medium text-margin hidden sm:block">Kuota</span>
	</button>

	{#if showDetails}
	<div class="absolute right-0 mt-2 w-56 bg-paper border border-margin/20 rounded-xl shadow-lg py-2 animate-fade-in z-50">
		<div class="px-4 py-2 border-b border-margin/20">
			<p class="text-xs font-medium text-margin/60 uppercase tracking-wide">Sisa Kuota</p>
			{#if $tierStore === 'premium'}
			<p class="text-sm text-correct font-medium mt-1">Unlimited (Premium)</p>
			{:else}
			<p class="text-xs text-margin/60 mt-1">Reset harian/bulanan</p>
			{/if}
		</div>

		<ul class="px-2 py-2 space-y-3">
			<li>
				<div class="flex items-center justify-between text-sm mb-1">
					<span class="font-medium">Brainstorm</span>
					<span class="text-margin/60">{$usageRemaining.brainstorm}/20 hari</span>
				</div>
				<div class="h-1.5 bg-margin/10 rounded-full overflow-hidden">
					<div
						class="h-full rounded-full transition-all duration-300"
						style="width: {Math.min(100, ($usageRemaining.brainstorm / 20) * 100)}%;
							   background-color: {$usageRemaining.brainstorm > 4 ? 'var(--color-correct)' : 'var(--color-alert)'};"
					/>
				</div>
			</li>

			<li>
				<div class="flex items-center justify-between text-sm mb-1">
					<span class="font-medium">Feedback Draft</span>
					<span class="text-margin/60">{$usageRemaining.feedback}/3 bulan</span>
				</div>
				<div class="h-1.5 bg-margin/10 rounded-full overflow-hidden">
					<div
						class="h-full rounded-full transition-all duration-300"
						style="width: {Math.min(100, ($usageRemaining.feedback / 3) * 100)}%;
							   background-color: {$usageRemaining.feedback > 0 ? 'var(--color-correct)' : 'var(--color-alert)'};"
					/>
				</div>
			</li>

			<li>
				<div class="flex items-center justify-between text-sm mb-1">
					<span class="font-medium">Pencarian Referensi</span>
					<span class="text-margin/60">{$usageRemaining.search}/5 bulan</span>
				</div>
				<div class="h-1.5 bg-margin/10 rounded-full overflow-hidden">
					<div
						class="h-full rounded-full transition-all duration-300"
						style="width: {Math.min(100, ($usageRemaining.search / 5) * 100)}%;
							   background-color: {$usageRemaining.search > 1 ? 'var(--color-correct)' : 'var(--color-alert)'};"
					/>
				</div>
			</li>

			<li>
				<div class="flex items-center justify-between text-sm mb-1">
					<span class="font-medium">Rangkuman & Flashcard</span>
					<span class="text-margin/60">{$usageRemaining.summarize}/2 bulan</span>
				</div>
				<div class="h-1.5 bg-margin/10 rounded-full overflow-hidden">
					<div
						class="h-full rounded-full transition-all duration-300"
						style="width: {Math.min(100, ($usageRemaining.summarize / 2) * 100)}%;
							   background-color: {$usageRemaining.summarize > 0 ? 'var(--color-correct)' : 'var(--color-alert)'};"
					/>
				</div>
			</li>
		</ul>

		{#if $tierStore === 'free'}
		<hr class="mx-4 my-2 border-margin/20" />
		<div class="px-4 pb-2">
			<a href="/settings/billing" class="block text-center px-3 py-2 text-sm font-medium text-paper bg-highlight rounded-lg hover:bg-highlight/90 transition-colors">
				Upgrade ke Premium
			</a>
		</div>
		{/if}
	</div>
	{/if}
</div>