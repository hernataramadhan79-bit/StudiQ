<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { supabase } from '$lib/client/db/supabase';
	import { loadUser } from '$lib/client/stores/auth';
	import { onMount } from 'svelte';
	import { showToast } from '$lib/client/stores/toast';

	onMount(async () => {
		const redirect = $page.url.searchParams.get('redirect') ?? '/dashboard';
		const code = $page.url.searchParams.get('code');

		if (code) {
			const { error } = await supabase.auth.exchangeCodeForSession(code);
			if (error) {
				showToast({ type: 'error', message: error.message });
				goto('/login');
			} else {
				await loadUser();
				showToast({ type: 'success', message: 'Berhasil masuk!' });
				goto(redirect);
			}
		} else {
			goto('/login');
		}
	});
</script>

<div class="flex items-center justify-center min-h-screen">
	<div class="animate-spin rounded-full h-12 w-12 border-4 border-margin border-t-transparent" />
</div>