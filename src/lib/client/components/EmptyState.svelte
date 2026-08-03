<script lang="ts">
	interface Props {
		icon?: string;
		title: string;
		description: string;
		action?: { label: string; href: string };
		secondaryAction?: { label: string; href: string };
	}

	let { icon, title, description, action, secondaryAction }: Props = $props();
</script>

<div class="text-center py-12 px-4">
	{#if icon}
	<div class="mx-auto mb-4 w-16 h-16 rounded-2xl bg-margin/10 flex items-center justify-center">
		<svg class="w-8 h-8 text-margin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			{#if icon === 'chat'}
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
			{:else if icon === 'document'}
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
			{:else if icon === 'search'}
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
			{:else if icon === 'brain'}
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.734-.988-2.386l-.548-.547z" />
			{:else}
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.734-.988-2.386l-.548-.547z" />
			{/if}
		</svg>
	</div>
	{/if}

	<h3 class="font-display text-lg font-semibold mb-2">{title}</h3>
	<p class="text-margin/60 text-sm mb-6 max-w-sm mx-auto">{description}</p>

	<div class="flex flex-col sm:flex-row items-center justify-center gap-3">
		{#if action}
		<a href={action.href} class="btn-primary w-full sm:w-auto">
			{action.label}
		</a>
		{/if}
		{#if secondaryAction}
		<a href={secondaryAction.href} class="btn-secondary w-full sm:w-auto">
			{secondaryAction.label}
		</a>
		{/if}
	</div>
</div>