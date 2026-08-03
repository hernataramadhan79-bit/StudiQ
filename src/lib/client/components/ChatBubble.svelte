<script lang="ts">
	interface Props {
		role: 'user' | 'assistant';
		content: string;
		streaming?: boolean;
	}

	let { role, content, streaming = false }: Props = $props();
</script>

<div class="flex gap-3 {role === 'user' ? 'flex-row-reverse' : ''} animate-fade-in">
	<div
		class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium
			{role === 'user' ? 'bg-highlight/20 text-highlight' : 'bg-margin/10 text-margin'}"
	>
		{role === 'user' ? 'K' : 'AI'}
	</div>

	<div
		class="max-w-[75%] {role === 'user' ? 'text-right' : ''}
			{streaming ? 'animate-pulse' : ''}"
	>
		<div
			class="inline-block px-4 py-2 rounded-2xl text-sm leading-relaxed
				{role === 'user'
					? 'bg-margin text-paper rounded-tr-sm'
					: 'bg-margin/10 text-ink rounded-tl-sm'}"
		>
			{#if content}
			<pre class="whitespace-pre-wrap text-left">{content}</pre>
			{:else}
			<div class="flex items-center gap-1 text-margin/40">
				<span class="animate-bounce">.</span>
				<span class="animate-bounce" style="animation-delay: 0.1s">.</span>
				<span class="animate-bounce" style="animation-delay: 0.2s">.</span>
			</div>
			{/if}
			{#if streaming}
			<span class="inline-block w-1 h-4 bg-margin/50 animate-pulse ml-1" aria-hidden="true" />
			{/if}
		</div>

		{#if !streaming && content}
		<div class="mt-1 flex items-center gap-2 text-xs text-margin/40">
			<time>{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</time>
		</div>
		{/if}
	</div>
</div>