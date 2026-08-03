<script lang="ts">
	interface Props {
		paper: {
			title: string;
			authors: string;
			year: number;
			abstract: string;
			venue?: string;
			doi?: string;
			url?: string;
			citationCount?: number;
			source: string;
		};
		index: number;
		referenceId: string;
		onSummarize: (index: number) => void;
		onCite: (index: number, style: 'APA' | 'MLA' | 'Chicago') => void;
		summarizing?: number | null;
		citing?: { index: number; style: string } | null;
		summary?: string;
		citations?: Record<string, string>;
	}

	let { paper, index, referenceId, onSummarize, onCite, summarizing, citing, summary, citations }: Props = $props();

	let showCiteModal = false;
	let selectedStyle: 'APA' | 'MLA' | 'Chicago' = 'APA';
</script>

<div class="card-base p-6 animate-fade-in">
	<div class="flex items-start gap-4">
		<div class="flex-shrink-0 w-10 h-10 rounded-lg bg-margin/10 flex items-center justify-center text-margin">
			<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
			</svg>
		</div>
		<div class="flex-1 min-w-0">
			<h3 class="font-semibold text-ink truncate">{paper.title}</h3>
			<div class="flex flex-wrap items-center gap-3 mt-1 text-sm text-margin/60">
				<span>{paper.authors}</span>
				<span>•</span>
				<span>{paper.year}</span>
				{#if paper.venue}
				<span>•</span>
				<span>{paper.venue}</span>
				{/if}
				{#if paper.citationCount !== undefined}
				<span>•</span>
				<span>📖 {paper.citationCount}</span>
				{/if}
			</div>

			{#if paper.abstract}
			<p class="mt-3 text-sm text-margin/70 line-clamp-3">{paper.abstract}</p>
			{/if}

			<div class="flex flex-wrap items-center gap-2 mt-4">
				<button
					on:click={() => onSummarize(index)}
					disabled={summarizing === index}
					class="btn-secondary text-sm py-1.5 px-3"
				>
					{summarizing === index ? 'Membuat ringkasan...' : 'Rangkum'}
				</button>

				<button
					on:click={() => { selectedStyle = 'APA'; showCiteModal = true; }}
					disabled={citing?.index === index}
					class="btn-secondary text-sm py-1.5 px-3"
				>
					{citing?.index === index ? 'Membuat sitasi...' : 'Sitasi'}
				</button>

				{#if paper.doi || paper.url}
				<a
					href={paper.doi ? `https://doi.org/${paper.doi}` : paper.url}
					target="_blank"
					rel="noopener noreferrer"
					class="btn-ghost text-sm py-1.5 px-3"
				>
					Lihat Sumber
				</a>
				{/if}
			</div>

			{#if summary}
			<div class="mt-4 p-3 bg-paper/50 rounded-lg border border-margin/20 animate-slide-up">
				<p class="text-sm text-ink">{summary}</p>
			</div>
			{/if}

			{#if citations && Object.keys(citations).length > 0}
			<div class="mt-4 space-y-2 animate-slide-up">
				{#each Object.entries(citations) as [style, citation]}
				<div class="flex items-center gap-2 p-2 bg-paper/50 rounded-lg border border-margin/20">
					<code class="flex-1 text-xs text-ink font-mono break-all">{citation}</code>
					<button
						on:click={() => navigator.clipboard.writeText(citation)}
						class="btn-ghost p-1.5 text-xs"
						title="Salin"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 012-2h10a2 2 0 012 2v1m-6 9h6" />
						</svg>
					</button>
				</div>
				{/each}
			</div>
			{/if}
		</div>
	</div>
</div>

{#if showCiteModal}
<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50" on:click={() => showCiteModal = false}>
	<div class="bg-paper rounded-xl p-6 w-full max-w-md animate-slide-up" on:click|stopPropagation>
		<div class="flex items-center justify-between mb-4">
			<h3 class="font-display text-lg font-semibold">Pilih Format Sitasi</h3>
			<button on:click={() => showCiteModal = false} class="p-1 text-margin/50 hover:text-margin">
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
			</button>
		</div>
		<div class="space-y-2">
			{#each ['APA', 'MLA', 'Chicago'] as style}
			<button
				on:click={() => { onCite(index, style); showCiteModal = false; }}
				disabled={citing?.index === index}
				class="btn-secondary w-full justify-start"
			>
				{style}
				{citing?.index === index && citing.style === style && ' (memproses...)'}
			</button>
			{/each}
		</div>
	</div>
</div>
{/if}