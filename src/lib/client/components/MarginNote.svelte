<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	interface Props {
		note: {
			span: string;
			issue: string;
			suggestion: string;
		};
		category: string;
		categoryColor: string;
	}

	let { note, category, categoryColor }: Props = $props();

	const dispatch = createEventDispatcher<{ expand: boolean }>();
	let expanded = false;

	const categoryIcons: Record<string, string> = {
		clarity: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
		structure: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>',
		consistency: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
		grammar: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>',
	};
</script>

<div class="margin-note-group">
	<!-- Margin line indicator -->
	<div class="margin-note-line" style="border-color: {categoryColor};" />

	<!-- Collapsed note -->
	<button
		on:click={() => expanded = !expanded}
		class="w-full text-left p-3 rounded-lg bg-paper border border-margin/20 hover:border-margin/40 transition-colors group"
		aria-expanded={expanded}
	>
		<div class="flex items-start gap-2">
			<div class="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style="background-color: {categoryColor}15;">
				{@html categoryIcons[category] ?? categoryIcons.clarity}
			</div>
			<div class="flex-1 min-w-0">
				<p class="text-xs font-medium text-margin/60 uppercase tracking-wide">{category}</p>
				<p class="text-sm text-ink mt-0.5 truncate group-hover:no-truncate">{note.span}</p>
				<p class="text-xs text-margin/50 mt-1 line-clamp-1">{note.issue}</p>
			</div>
			<svg class="w-4 h-4 text-margin/40 flex-shrink-0 transition-transform" style="transform: {expanded ? 'rotate(180deg)' : 'rotate(0)'};" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
			</svg>
		</div>
	</button>

	<!-- Expanded detail -->
	{#if expanded}
	<div class="animate-slide-up mt-2 p-4 rounded-lg border-l-4 bg-paper/50" style="border-color: {categoryColor};">
		<div class="space-y-3">
			<div>
				<p class="text-xs font-medium text-margin/60 uppercase tracking-wide mb-1">Lokasi</p>
				<p class="text-sm text-ink font-mono bg-margin/5 px-2 py-1 rounded">{note.span}</p>
			</div>
			<div>
				<p class="text-xs font-medium text-margin/60 uppercase tracking-wide mb-1">Masalah</p>
				<p class="text-sm text-ink">{note.issue}</p>
			</div>
			<div>
				<p class="text-xs font-medium text-margin/60 uppercase tracking-wide mb-1">Saran Perbaikan</p>
				<p class="text-sm text-cursor">{note.suggestion}</p>
			</div>
		</div>
	</div>
	{/if}
</div>

<style>
	.margin-note-group {
		position: relative;
	}

	.margin-note-line {
		position: absolute;
		left: -12px;
		top: 8px;
		bottom: 8px;
		width: 2px;
		border-radius: 1px;
	}
</style>