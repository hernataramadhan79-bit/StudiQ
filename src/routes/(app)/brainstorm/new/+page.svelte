<script lang="ts">
	import { goto } from '$app/navigation';
	import { supabase } from '$lib/client/db/supabase';
	import { userStore } from '$lib/client/stores/auth';
	import { showToast } from '$lib/client/stores/toast';
	import { enhance } from '$app/forms';

	let topic = '';
	let loading = false;

	const examples = [
		"Peran AI dalam pendidikan tinggi Indonesia",
		"Strategi pemasaran UMKM di era TikTok Shop",
		"Dampak perubahan iklim terhadap pertanian padi di Jawa",
		"Desain UI/UX aplikasi kesehatan mental untuk mahasiswa",
		"Analisis kebijakan kampus merdeka belajar",
	];

	async function handleCreateSession(event: SubmitEvent) {
		event.preventDefault();
		if (!topic.trim()) return;

		loading = true;
		try {
			const { data, error } = await supabase
				.from('chat_sessions')
				.insert({ user_id: $userStore!.id, title: topic.slice(0, 80) })
				.select()
				.single();

			if (error) throw error;

			showToast({ type: 'success', message: 'Sesi dibuat, mulai brainstorm!' });
			goto(`/brainstorm/${data.id}`);
		} catch (e: any) {
			showToast({ type: 'error', message: e.message ?? 'Gagal membuat sesi' });
		} finally {
			loading = false;
		}
	}
</script>

<div class="max-w-2xl mx-auto">
	<div class="mb-8">
		<h1 class="font-display text-2xl font-semibold mb-2">Mulai Brainstorm Baru</h1>
		<p class="text-margin/60">Masukkan topik, ide, atau pertanyaan awal tugasmu. AI akan membantu mengembangkan sudut pandang dengan pertanyaan reflektif.</p>
	</div>

	<div class="card-base p-6 md:p-8">
		<form onsubmit={handleCreateSession} class="space-y-6" use:enhance>
			<div>
				<label for="topic" class="block text-sm font-medium mb-2">Topik / Ide Awal</label>
				<textarea
					id="topic"
					bind:value={topic}
					rows={4}
					required
					class="input-base resize-none"
					placeholder="Contoh: Dampak work-from-home terhadap produktivitas karyawan Gen Z di Jakarta&#10;atau: Ide skripsi tentang UX design untuk aksesibilitas difabel"
					disabled={loading}
				></textarea>
				<p class="mt-1 text-xs text-margin/50">Minimal 10 karakter. AI akan merespons dengan pertanyaan untuk mendorong pemikiran, bukan jawaban jadi.</p>
			</div>

			<button type="submit" class="btn-primary w-full" disabled={loading || topic.length < 10}>
				{#if loading}
				<svg class="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
					<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
					<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
				</svg>
				Memproses...
				{:else}
				Mulai Brainstorm
				{/if}
			</button>
		</form>

		<div class="mt-6 pt-6 border-t border-margin/20">
			<h3 class="font-medium mb-3">Contoh Topik</h3>
			<div class="flex flex-wrap gap-2">
				{#each examples as ex}
				<button
					type="button"
					onclick={() => topic = ex}
					class="px-3 py-1.5 text-sm bg-margin/5 hover:bg-margin/10 rounded-lg text-margin transition-colors"
				>
					{ex}
				</button>
				{/each}
			</div>
		</div>
	</div>
</div>