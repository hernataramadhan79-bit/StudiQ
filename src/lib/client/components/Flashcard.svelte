<script lang="ts">
	interface Props {
		question: string;
		answer: string;
		showAnswer: boolean;
		onFlip: () => void;
		onEdit: () => void;
		onEditAnswer: () => void;
		onDelete: () => void;
		editing: boolean;
		editField: 'question' | 'answer' | null;
		editValue: string;
		onSaveEdit: () => void;
		onCancelEdit: () => void;
	}

	let { question, answer, showAnswer, onFlip, onEdit, onEditAnswer, onDelete, editing, editField, editValue, onSaveEdit, onCancelEdit }: Props = $props();

	let flipped = false;
</script>

<div class="perspective-1000">
	<div
		class="relative w-full h-64 cursor-pointer transition-transform duration-700 transform-style-3d
			{flipped ? 'rotate-y-180' : ''}
			{editing ? 'rotate-y-0' : ''}"
		on:click={onFlip}
		role="button"
		tabindex={0}
		on:keydown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFlip(); }}}
		aria-label={showAnswer ? 'Kembali ke pertanyaan' : 'Tampilkan jawaban'}
	>
		<!-- Front: Question -->
		<div class="absolute w-full h-full backface-hidden bg-paper border border-margin/20 rounded-xl p-6 flex items-center justify-center shadow-lg">
			{#if editing && editField === 'question'}
			<div class="w-full">
				<label class="block text-xs font-medium text-margin/60 mb-1">Edit Pertanyaan</label>
				<textarea
					bind:value={editValue}
					rows={3}
					class="input-base font-mono text-sm resize-none"
				/>
				<div class="flex justify-end gap-2 mt-3">
					<button on:click={onCancelEdit} class="btn-secondary text-sm">Batal</button>
					<button on:click={onSaveEdit} class="btn-primary text-sm">Simpan</button>
				</div>
			</div>
			{:else}
			<div class="text-center">
				<p class="text-base leading-relaxed text-ink whitespace-pre-wrap">{question}</p>
				<div class="mt-4 text-xs text-margin/50 flex items-center justify-center gap-1">
					<svg class="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
					</svg>
					<span>Klik untuk flip</span>
				</div>
			</div>
			{/if}
		</div>

		<!-- Back: Answer -->
		<div class="absolute w-full h-full backface-hidden rotate-y-180 bg-paper border border-margin/20 rounded-xl p-6 flex items-center justify-center shadow-lg">
			{#if editing && editField === 'answer'}
			<div class="w-full">
				<label class="block text-xs font-medium text-margin/60 mb-1">Edit Jawaban</label>
				<textarea
					bind:value={editValue}
					rows={3}
					class="input-base font-mono text-sm resize-none"
				/>
				<div class="flex justify-end gap-2 mt-3">
					<button on:click={onCancelEdit} class="btn-secondary text-sm">Batal</button>
					<button on:click={onSaveEdit} class="btn-primary text-sm">Simpan</button>
				</div>
			</div>
			{:else}
			<div class="text-center">
				<div class="flex items-center justify-center gap-2 mb-3">
					<span class="px-2 py-0.5 text-xs font-medium bg-correct/10 text-correct rounded-full">Jawaban</span>
				</div>
				<p class="text-base leading-relaxed text-ink whitespace-pre-wrap">{answer}</p>
				<div class="mt-4 flex items-center justify-center gap-2">
					<button on:click={onEdit} class="btn-ghost p-2 text-xs" aria-label="Edit pertanyaan" title="Edit pertanyaan">
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
					</button>
					<button on:click={onEditAnswer} class="btn-ghost p-2 text-xs" aria-label="Edit jawaban" title="Edit jawaban">
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
					</button>
					<button on:click={onDelete} class="btn-ghost p-2 text-xs text-alert" aria-label="Hapus" title="Hapus">
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
					</button>
				</div>
			</div>
			{/if}
		</div>
	</div>
</div>

<script>
	// Sync flipped state with showAnswer
	$: flipped = showAnswer;
</script>

<style>
	.perspective-1000 {
		perspective: 1000px;
	}
	.transform-style-3d {
		transform-style: preserve-3d;
	}
	.rotate-y-180 {
		transform: rotateY(180deg);
	}
	.backface-hidden {
		backface-visibility: hidden;
	}

	@media (prefers-reduced-motion: reduce) {
		.transform-style-3d {
			transition: none;
		}
	}
</style>