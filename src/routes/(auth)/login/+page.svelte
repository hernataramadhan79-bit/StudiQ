<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { supabase } from '$lib/client/db/supabase';
	import { showToast } from '$lib/client/stores/toast';
	import { enhance } from '$app/forms';

	let email = '';
	let password = '';
	let loading = false;
	let error = '';

	const redirect = $page.url.searchParams.get('redirect') ?? '/dashboard';

	async function handleLogin(event: SubmitEvent) {
		event.preventDefault();
		error = '';
		loading = true;

		try {
			const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
			if (authError) throw authError;
			showToast({ type: 'success', message: 'Berhasil masuk!' });
			goto(redirect);
		} catch (e: any) {
			error = e.message ?? 'Terjadi kesalahan. Periksa email dan kata sandi.';
			showToast({ type: 'error', message: error });
		} finally {
			loading = false;
		}
	}

	async function handleOAuth(provider: 'google') {
		const { error } = await supabase.auth.signInWithOAuth({
			provider,
			options: { redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirect)}` },
		});
		if (error) showToast({ type: 'error', message: error.message });
	}
</script>

<div class="card-base p-8 animate-fade-in">
	<div class="text-center mb-8">
		<a href="/" class="font-display text-3xl font-semibold text-ink">StudiQ</a>
		<h1 class="font-display text-2xl font-semibold mt-4 mb-2">Selamat Datang Kembali</h1>
		<p class="text-margin/60">Masuk untuk melanjutkan ke dashboard</p>
	</div>

	{#if error}
	<div class="mb-6 p-3 rounded-lg bg-alert/10 border border-alert/30 text-alert text-sm" role="alert">
		{error}
	</div>
	{/if}

	<form on:submit={handleLogin} class="space-y-4" use:enhance>
		<div>
			<label for="email" class="block text-sm font-medium mb-1">Email</label>
			<input
				id="email"
				type="email"
				bind:value={email}
				required
				autocomplete="email"
				class="input-base"
				placeholder="kamu@email.com"
				disabled={loading}
			/>
		</div>

		<div>
			<label for="password" class="block text-sm font-medium mb-1">Kata Sandi</label>
			<input
				id="password"
				type="password"
				bind:value={password}
				required
				autocomplete="current-password"
				class="input-base"
				placeholder="••••••••"
				disabled={loading}
			/>
		</div>

		<button type="submit" class="btn-primary w-full" disabled={loading}>
			{#if loading}
			<svg class="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
				<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
				<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
			</svg>
			Memproses...
			{:else}
			Masuk
			{/if}
		</button>
	</form>

	<div class="relative my-6">
		<div class="absolute inset-0 flex items-center">
			<div class="w-full border-t border-margin/20" />
		</div>
		<div class="relative flex justify-center text-sm">
			<span class="px-2 bg-paper text-margin/50">Atau lanjutkan dengan</span>
		</div>
	</div>

	<button
		on:click={() => handleOAuth('google')}
		class="btn-secondary w-full flex items-center justify-center gap-2"
		disabled={loading}
	>
		<svg class="w-5 h-5" viewBox="0 0 24 24">
			<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
			<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
			<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
			<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
		</svg>
		Google
	</button>

	<p class="mt-6 text-center text-sm text-margin/60">
		Belum punya akun? <a href="/register?redirect={redirect}" class="font-medium text-margin hover:text-ink underline">Daftar di sini</a>
	</p>

	<p class="mt-4 text-center text-xs text-margin/40">
		Dengan masuk, kamu menyetujui <a href="#" class="underline hover:text-ink">Syarat Ketentuan</a> dan <a href="#" class="underline hover:text-ink">Kebijakan Privasi</a>.
	</p>
</div>