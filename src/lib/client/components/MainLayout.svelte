<script lang="ts" generics="MarginContent extends object = Record<string, never>">
	import { createEventDispatcher } from 'svelte';
	import { page } from '$app/stores';

	interface Props {
		children: import('svelte').Snippet;
		marginContent?: import('svelte').Snippet<[MarginContent]>;
		marginData?: MarginContent;
	}

	let { children, marginContent, marginData }: Props = $props();

	const dispatch = createEventDispatcher<{
		marginToggle: boolean;
	}>();
</script>

<div class="flex min-h-screen">
	<!-- Main content column -->
	<main class="flex-1 min-w-0 p-4 md:p-6 lg:p-8 max-w-3xl mx-auto">
		{@render children()}
	</main>

	<!-- Margin annotation column (desktop only) -->
	{#if marginContent}
	<aside
		id="margin-column"
		class="hidden lg:block w-[var(--spacing-margin-col)] flex-shrink-0 px-4 py-6 border-l border-margin/20 overflow-y-auto max-h-screen sticky top-0"
		role="complementary"
		aria-label="Catatan AI"
	>
		<div class="space-y-4">
			{@render marginContent(marginData ?? ({} as MarginContent))}
		</div>
	</aside>
	{/if}

	<!-- Mobile margin drawer -->
	{#if marginContent}
	<div
		id="margin-drawer"
		class="lg:hidden fixed inset-0 z-50 bg-ink/50 transition-opacity"
		role="dialog"
		aria-modal="true"
		aria-label="Catatan AI"
	>
		<div class="fixed right-0 top-0 h-full w-[85vw] max-w-sm bg-paper shadow-xl transform transition-transform duration-300 ease-out"
			style:transform="translateX(0%)"
		>
			<div class="flex items-center justify-between p-4 border-b border-margin/20">
				<h2 class="font-display text-lg font-semibold">Catatan AI</h2>
				<button
					onclick={() => dispatch('marginToggle', false)}
					class="p-2 rounded-lg hover:bg-margin/10 focus-ring"
					aria-label="Tutup catatan"
				>
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>
			<div class="p-4 overflow-y-auto max-h-[calc(100%-60px)]">
				{@render marginContent(marginData ?? ({} as MarginContent))}
			</div>
		</div>
	</div>
	{/if}
</div>