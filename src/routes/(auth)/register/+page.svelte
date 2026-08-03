<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { supabase } from '$lib/client/db/supabase';
	import { showToast } from '$lib/client/stores/toast';
	import { enhance } from '$app/forms';

	let fullName = '';
	let email = '';
	let password = '';
	let confirmPassword = '';
	let loading = false;
	let error = '';

	const redirect = $page.url.searchParams.get('redirect') ?? '/dashboard';

	async function handleRegister(event: SubmitEvent) {
		event.preventDefault();
		error = '';
		loading = true;

		if (password !== confirmPassword) {
			error = 'Kata sandi tidak cocok';
			showToast({ type: 'error', message: error });
			loading = false;
			return;
		}

		if (password.length < 8) {
			error = 'Kata sandi minimal 8 karakter';
			showToast({ type: 'error', message: error });
			loading = false;
			return;
		}

		try {
			const { data, error: authError } = await supabase.auth.signUp({
				email,
				password,
				options: { data: { full_name: fullName } },
			});

			if (authError) throw authError;

			if (data.user && !data.session) {
				showToast({ type: 'info', message: 'Periksa email untuk verifikasi akun' });
				goto(`/login?redirect=${encodeURIComponent(redirect)}`);
			} else {
				showToast({ type: 'success', message: 'Akun berhasil dibuat!' });
				goto(redirect);
			}
		} catch (e: any) {
			error = e.message ?? 'Terjadi kesalahan. Coba lagi.';
			showToast({ type: 'error', message: error });
		} finally {
			loading = false;
		}
	}
</script>

<div class="card-base p-8 animate-fade-in">
	<div class="text-center mb-8">
		<a href="/" class="font-display text-3xl font-semibold text-ink">StudiQ</a>
		<h1 class="font-display text-2xl font-semibold mt-4 mb-2">Buat Akun Baru</h1>
		<p class="text-margin/60">Mulai gunakan AI academic companion gratis</p>
	</div>

	{#if error}
	<div class="mb-6 p-3 rounded-lg bg-alert/10 border border-alert/30 text-alert text-sm" role="alert">
		{error}
	</div>
	{/if}

	<form on:submit={handleRegister} class="space-y-4" use:enhance>
		<div>
			<label for="fullName" class="block text-sm font-medium mb-1">Nama Lengkap</label>
			<input
				id="fullName"
				type="text"
				bind:value={fullName}
				required
				autocomplete="name"
				class="input-base"
				placeholder="Nama lengkapmu"
				disabled={loading}
			/>
		</div>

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
				minlength={8}
				autocomplete="new-password"
				class="input-base"
				placeholder="Minimal 8 karakter"
				disabled={loading}
			/>
		</div>

		<div>
			<label for="confirmPassword" class="block text-sm font-medium mb-1">Konfirmasi Kata Sandi</label>
			<input
				id="confirmPassword"
				type="password"
				bind:value={confirmPassword}
				required
				autocomplete="new-password"
				class="input-base"
				placeholder="Ulangi kata sandi"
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
			Daftar Gratis
			{/if}
		</button>
	</form>

	<p class="mt-6 text-center text-sm text-margin/60">
		Sudah punya akun? <a href="/login?redirect={redirect}" class="font-medium text-margin hover:text-ink underline">Masuk di sini</a>
	</p>

	<p class="mt-4 text-center text-xs text-margin/40">
		Dengan mendaftar, kamu menyetujui <a href="#" class="underline hover:text-ink">Syarat Ketentuan</a> dan <a href="#" class="underline hover:text-ink">Kebijakan Privasi</a>.
	</p>
</div>