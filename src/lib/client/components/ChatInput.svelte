<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	interface Props {
		disabled?: boolean;
		placeholder?: string;
	}

	let { disabled = false, placeholder = 'Ketik pesan...' }: Props = $props();

	const dispatch = createEventDispatcher<{ send: string }>();

	let content = '';
	let textareaRef: HTMLTextAreaElement;

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	}

	function handleSend() {
		if (content.trim() && !disabled) {
			dispatch('send', content.trim());
			content = '';
			textareaRef?.focus();
		}
	}

	function handleInput() {
		textareaRef.style.height = 'auto';
		textareaRef.style.height = Math.min(textareaRef.scrollHeight, 120) + 'px';
	}
</script>

<div class="flex items-end gap-2">
	<textarea
		bind:this={textareaRef}
		bind:value={content}
		on:keydown={handleKeydown}
		on:input={handleInput}
		disabled={disabled}
		placeholder={placeholder}
		class="input-base flex-1 resize-none min-h-[44px] max-h-[120px]"
		aria-label="Pesan"
		rows={1}
	/>

	<button
		on:click={handleSend}
		disabled={disabled || !content.trim()}
		class="btn-primary p-3 flex-shrink-0 rounded-xl"
		aria-label="Kirim pesan"
	>
		<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
		</svg>
	</button>
</div>