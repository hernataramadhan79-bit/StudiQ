<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { loadUser } from '$lib/client/stores/auth';
	import { page } from '$app/stores';

	let { children } = $props();

	onMount(() => {
		loadUser();
	});
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<meta name="theme-color" content="#F7F5F0" />
</svelte:head>

<div class="min-h-screen bg-paper text-ink font-body transition-colors duration-200">
	{@render children()}
</div>