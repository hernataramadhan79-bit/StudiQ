<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	interface Props {
		disabled?: boolean;
		acceptedTypes?: string[];
		maxSizeMB?: number;
		pasteEnabled?: boolean;
		pastePlaceholder?: string;
		uploading?: boolean;
	}

	let { disabled = false, acceptedTypes = [], maxSizeMB = 10, pasteEnabled = false, pastePlaceholder = '', uploading = false }: Props = $props();

	const dispatch = createEventDispatcher<{ upload: File; paste: string }>();

	let dragActive = false;
	let pasteText = '';

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		dragActive = true;
	}

	function handleDragLeave(e: DragEvent) {
		e.preventDefault();
		dragActive = false;
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		dragActive = false;
		const file = e.dataTransfer?.files[0];
		if (file) validateAndUpload(file);
	}

	function handleFileSelect(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (file) validateAndUpload(file);
		input.value = '';
	}

	function validateAndUpload(file: File) {
		if (disabled) return;

		// Check file type
		if (acceptedTypes.length > 0 && !acceptedTypes.includes(file.type)) {
			dispatch('upload', new File([''], 'error', { type: 'text/plain' }));
			return;
		}

		// Check file size
		if (file.size > maxSizeMB * 1024 * 1024) {
			alert(`File terlalu besar. Maksimal ${maxSizeMB}MB.`);
			return;
		}

		dispatch('upload', file);
	}

	function handlePasteSubmit() {
		if (pasteText.trim() && pasteEnabled) {
			dispatch('paste', pasteText.trim());
			pasteText = '';
		}
	}
</script>

<div class="card-base p-6 space-y-6">
	<!-- Drag & Drop Zone -->
	<div
		class="border-2 border-dashed rounded-xl p-8 text-center transition-colors
			{dragActive ? 'border-highlight bg-highlight/5' : 'border-margin/30 hover:border-margin/50'}
			{disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}"
		on:dragover={handleDragOver}
		on:dragleave={handleDragLeave}
		on:drop={handleDrop}
		on:click={() => !disabled && fileInput?.click()}
		role="button"
		tabindex={disabled ? -1 : 0}
		on:keydown={(e: KeyboardEvent) => { if ((e.key === 'Enter' || e.key === ' ') && !disabled) fileInput?.click(); }}
	>
		<input
			bind:this={fileInput}
			type="file"
			accept={acceptedTypes.join(',')}
			on:change={handleFileSelect}
			class="hidden"
			disabled={disabled}
			aria-label="Pilih file"
		/>

		<svg class="w-12 h-12 mx-auto mb-4 {dragActive ? 'text-highlight' : 'text-margin/40'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
		</svg>

		<p class="font-medium {dragActive ? 'text-highlight' : 'text-ink'}">
			{dragActive ? 'Lepaskan file di sini' : 'Seret file ke sini atau klik untuk pilih'}
		</p>
		<p class="text-sm text-margin/60 mt-1">
			PDF, DOCX, PPTX • Maks {maxSizeMB}MB
		</p>
	</div>

	<!-- Or Divider -->
	<div class="relative">
		<div class="absolute inset-0 flex items-center">
			<div class="w-full border-t border-margin/20" />
		</div>
		<div class="relative flex justify-center text-sm">
			<span class="px-2 bg-paper text-margin/50">Atau</span>
		</div>
	</div>

	<!-- Paste Text Area -->
	{#if pasteEnabled}
	<div class="space-y-3">
		<label class="block text-sm font-medium">Tempelkan teks draft</label>
		<textarea
			bind:value={pasteText}
			placeholder={pastePlaceholder}
			rows={6}
			class="input-base font-mono text-sm resize-y min-h-[120px]"
			disabled={disabled || uploading}
		/>
		<div class="flex justify-end">
			<button
				on:click={handlePasteSubmit}
				disabled={disabled || uploading || !pasteText.trim()}
				class="btn-primary"
			>
				{uploading ? 'Memproses...' : 'Kirim Teks'}
			</button>
		</div>
	</div>
	{/if}

	{#if uploading}
	<div class="flex items-center justify-center gap-3 py-4">
		<div class="animate-spin rounded-full h-6 w-6 border-2 border-margin border-t-transparent" />
		<span class="text-sm text-margin/60">AI sedang membaca draft kamu...</span>
	</div>
	{/if}
</div>

<script>
	let fileInput: HTMLInputElement;
</script>