<script lang="ts">
	import Flashcard from './Flashcard.svelte';

	interface Props {
		flashcards: any[];
		onEdit: (fc: any, field: 'question' | 'answer', value: string) => void;
		onDelete: (fc: any) => void;
		userId: string;
		documentId: string;
	}

	let { flashcards, onEdit, onDelete, userId, documentId }: Props = $props();

	let currentIndex = 0;
	let showAnswer = false;
	let editingId: string | null = null;
	let editField: 'question' | 'answer' | null = null;
	let editValue = '';

	function nextCard() {
		if (currentIndex < flashcards.length - 1) {
			currentIndex++;
			showAnswer = false;
		}
	}

	function prevCard() {
		if (currentIndex > 0) {
			currentIndex--;
			showAnswer = false;
		}
	}

	function flipCard() {
		showAnswer = !showAnswer;
	}

	function startEdit(fc: any, field: 'question' | 'answer') {
		editingId = fc.id;
		editField = field;
		editValue = fc[field];
	}

	function saveEdit() {
		if (editingId && editField) {
			onEdit(flashcards.find(f => f.id === editingId)!, editField, editValue);
			editingId = null;
			editField = null;
		}
	}

	function cancelEdit() {
		editingId = null;
		editField = null;
	}
</script>

{#if flashcards.length === 0}
<div class="text-center py-12">
	<svg class="w-16 h-16 mx-auto mb-4 text-margin/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
		<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
	</svg>
	<p class="text-margin/60 mb-4">Belum ada flashcard</p>
	<p class="text-sm text-margin/50 mb-6">Flashcard akan dibuat otomatis setelah materi diproses, atau tambahkan manual.</p>
</div>
{:else}
<div class="space-y-6">
	<!-- Study Mode -->
	<div class="card-base p-6">
		<div class="flex items-center justify-between mb-6">
			<h3 class="font-display text-lg font-semibold">Mode Latihan</h3>
			<div class="flex items-center gap-2 text-sm text-margin/60">
				<span>{currentIndex + 1} / {flashcards.length}</span>
				<div class="flex-1 h-1.5 bg-margin/10 rounded-full mx-4">
					<div
						class="h-full rounded-full bg-highlight transition-all duration-300"
						style="width: {((currentIndex + 1) / flashcards.length) * 100}%"
					/>
				</div>
			</div>
		</div>

		<Flashcard
			question={flashcards[currentIndex].question}
			answer={flashcards[currentIndex].answer}
			showAnswer={showAnswer}
			onFlip={flipCard}
			onEdit={() => startEdit(flashcards[currentIndex], 'question')}
			onEditAnswer={() => startEdit(flashcards[currentIndex], 'answer')}
			onDelete={() => onDelete(flashcards[currentIndex])}
			editing={editingId === flashcards[currentIndex].id}
			editField={editField}
			editValue={editValue}
			onSaveEdit={saveEdit}
			onCancelEdit={cancelEdit}
		/>

		<div class="flex items-center justify-between mt-6">
			<button
				on:click={prevCard}
				disabled={currentIndex === 0}
				class="btn-secondary"
			>
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
				</svg>
				Sebelumnya
			</button>

			<button
				on:click={flipCard}
				class="btn-primary px-6"
			>
				{showAnswer ? 'Sembunyikan Jawaban' : 'Tampilkan Jawaban'}
			</button>

			<button
				on:click={nextCard}
				disabled={currentIndex === flashcards.length - 1}
				class="btn-secondary"
			>
				Selanjutnya
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
				</svg>
			</button>
		</div>
	</div>

	<!-- All Cards List -->
	<div class="card-base p-6">
		<div class="flex items-center justify-between mb-4">
			<h3 class="font-display text-lg font-semibold">Daftar Flashcard</h3>
		</div>
		<div class="space-y-3 max-h-96 overflow-y-auto">
			{#each flashcards as fc, i}
			<div class="flex items-start gap-3 p-3 bg-paper/50 rounded-lg border border-margin/20">
				<span class="flex-shrink-0 w-8 h-8 rounded-full bg-margin/10 flex items-center justify-center text-sm font-medium text-margin">{i + 1}</span>
				<div class="flex-1 min-w-0">
					<p class="font-medium text-sm">{fc.question}</p>
					<p class="text-xs text-margin/60 mt-1 line-clamp-2">{fc.answer}</p>
				</div>
				<div class="flex items-center gap-1 flex-shrink-0">
					<button
						on:click={() => startEdit(fc, 'question')}
						class="p-1.5 text-margin/50 hover:text-margin rounded"
						aria-label="Edit pertanyaan"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
					</button>
					<button
						on:click={() => startEdit(fc, 'answer')}
						class="p-1.5 text-margin/50 hover:text-margin rounded"
						aria-label="Edit jawaban"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
					</button>
					<button
						on:click={() => onDelete(fc)}
						class="p-1.5 text-alert/50 hover:text-alert rounded"
						aria-label="Hapus flashcard"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
					</button>
				</div>
			</div>
			{/each}
		</div>
	</div>
</div>
{/if}