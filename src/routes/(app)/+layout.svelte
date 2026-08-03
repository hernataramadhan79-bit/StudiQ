<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { userStore, loadUser, clearUser } from '$lib/client/stores/auth';
	import { tierStore } from '$lib/client/stores/auth';
	import { fetchUsage } from '$lib/client/stores/usage';
	import Header from '$lib/client/components/Header.svelte';
	import MainLayout from '$lib/client/components/MainLayout.svelte';
	import ToastContainer from '$lib/client/components/ToastContainer.svelte';

	let { children } = $props();

	onMount(async () => {
		await loadUser();
		const { supabase } = await import('$lib/client/db/supabase');
		const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
			if (session?.user) {
				loadUser();
			} else {
				clearUser();
			}
		});
		return () => subscription.unsubscribe();
	});

	$effect(() => {
		if ($page.url.pathname.startsWith('/(app)') && !$userStore) {
			goto('/login?redirect=' + encodeURIComponent($page.url.pathname));
		}
	});
</script>

{#if $userStore}
<MainLayout>
	<Header user={$userStore} tier={$tierStore} />
	{@render children()}
</MainLayout>
<ToastContainer />
{:else}
<div class="min-h-screen flex items-center justify-center p-4">
	<div class="animate-spin rounded-full h-12 w-12 border-4 border-margin border-t-transparent"></div>
</div>
{/if}