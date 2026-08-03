<script lang="ts">
	import { goto } from '$app/navigation';
	import { userStore } from '$lib/client/stores/auth';
	import { onMount } from 'svelte';

	onMount(() => {
		if ($userStore) {
			goto('/dashboard');
		}
	});

	function FeatureCard({ icon, title, description, limit }: { icon: string; title: string; description: string; limit: string }) {
		const icons: Record<string, string> = {
			brainstorm: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.734-.988-2.386l-.548-.547z" /></svg>',
			feedback: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>',
			references: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>',
			summarize: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>',
		};

		return `
			<div class="card-base p-6 hover:border-highlight/50 transition-colors">
				<div class="flex-shrink-0 w-12 h-12 rounded-xl bg-margin/10 flex items-center justify-center text-margin mb-4">
					${icons[icon] ?? icons.brainstorm}
				</div>
				<h3 class="font-display text-lg font-semibold mb-2">${title}</h3>
				<p class="text-margin/70 text-sm mb-4">${description}</p>
				<span class="text-xs text-margin/50">${limit}</span>
			</div>
		`;
	}

	function PrincipleItem({ title, description }: { title: string; description: string }) {
		return `
			<div class="flex gap-4 p-4 bg-paper rounded-xl border border-margin/20">
				<div class="flex-shrink-0 w-10 h-10 rounded-lg bg-margin/10 flex items-center justify-center">
					<svg class="w-5 h-5 text-margin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</div>
				<div>
					<h3 class="font-semibold mb-1">${title}</h3>
					<p class="text-sm text-margin/70">${description}</p>
				</div>
			</div>
		`;
	}
</script>

<main class="min-h-screen flex flex-col">
	<!-- Hero Section -->
	<section class="flex-1 flex items-center justify-center px-4 py-16 md:py-24">
		<div class="max-w-3xl mx-auto text-center">
			<div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-highlight/10 border border-highlight/30 text-highlight text-sm font-medium mb-8 animate-fade-in">
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.734-.988-2.386l-.548-.547z" />
				</svg>
				AI Academic Companion untuk Mahasiswa Indonesia
			</div>

			<h1 class="font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-tight mb-6 text-balance">
				Menyelesaikan tugas lebih cepat, <br class="hidden sm:block" />tanpa menggantikan proses belajarmu
			</h1>

			<p class="text-lg md:text-xl text-margin/70 mb-10 max-w-2xl mx-auto leading-relaxed">
				StudiQ membantu brainstorming ide, memberi feedback draft, mencari referensi jurnal, dan membuat flashcard —
				semua dirancang untuk mendorong pemahamanmu, bukan menghasilin jawaban jadi.
			</p>

			<div class="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
				<a
					href="/register"
					class="btn-primary w-full sm:w-auto text-lg px-8 py-3"
				>
					Mulai Gratis
				</a>
				<a
					href="#features"
					class="btn-secondary w-full sm:w-auto text-lg px-8 py-3"
				>
					Lihat Fitur
				</a>
			</div>

			<p class="text-sm text-margin/50">
				Tidak ada kartu kredit diperlukan • Bebas iklan • Data milikmu sepenuhnya
			</p>
		</div>
	</section>

	<!-- Features Section -->
	<section id="features" class="py-16 md:py-24 bg-paper/50 border-y border-margin/10">
		<div class="max-w-6xl mx-auto px-4">
			<div class="text-center mb-16">
				<h2 class="font-display text-3xl md:text-4xl font-semibold mb-4">Fitur Utama</h2>
				<p class="text-margin/70 max-w-2xl mx-auto">Empat alat inti yang dirancang khusus untuk workflow akademik mahasiswa Indonesia</p>
			</div>

			<div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
				{@html FeatureCard({
					icon: 'brainstorm',
					title: 'Chat Brainstorm Akademik',
					description: 'AI membantu mengembangkan sudut pandang dan pertanyaan riset, bukan memberi jawaban instan. Dorong pemikiran kritis dengan pertanyaan balik reflektif.',
					limit: '20 pesan/hari (Gratis)'
				})}
				{@html FeatureCard({
					icon: 'feedback',
					title: 'Feedback Draft Tulisan',
					description: 'Upload draft esai/skripsi, dapatkan feedback terstruktur: kejelasan argumen, alur logika, konsistensi, tata bahasa. Tampilan margin note khas StudiQ.',
					limit: '3x/bulan (Gratis)'
				})}
				{@html FeatureCard({
					icon: 'references',
					title: 'Pencarian & Rangkuman Referensi',
					description: 'Cari jurnal via Semantic Scholar/CrossRef, dapatkan rangkuman per sumber, dan sitasi otomatis APA/MLA/Chicago.',
					limit: '5x/bulan (Gratis)'
				})}
				{@html FeatureCard({
					icon: 'summarize',
					title: 'Rangkuman & Flashcard dari Materi',
					description: 'Upload PDF/slide kuliah, dapatkan rangkuman poin utama dan set flashcard untuk latihan mandiri (spaced repetition).',
					limit: '2 dokumen/bulan (Gratis)'
				})}
			</div>
		</div>
	</section>

	<!-- Principles Section -->
	<section class="py-16 md:py-24">
		<div class="max-w-3xl mx-auto px-4 text-center">
			<h2 class="font-display text-3xl md:text-4xl font-semibold mb-6">Prinsip Kami</h2>
			<div class="space-y-4 text-left">
				{@html PrincipleItem({
					title: 'Bantu, bukan gantikan',
					description: 'Setiap fitur mendorong pemahaman, bukan menyediakan jawaban jadi yang tinggal disalin.'
				})}
				{@html PrincipleItem({
					title: 'Tidak ada fitur anti-plagiarisme',
					description: 'Tidak ada fitur yang dirancang untuk menghindari deteksi AI atau plagiarisme. Integritas akademik adalah prioritas.'
				})}
				{@html PrincipleItem({
					title: 'Privasi data penuh',
					description: 'Dokumen dan draftmu adalah data sensitif. Kamu punya kontrol penuh untuk menghapus data kapan saja (UU PDP compliant).'
				})}
				{@html PrincipleItem({
					title: 'Desain untuk Indonesia',
					description: 'Bahasa Indonesia, format sitasi lokal, UX yang memahami kebiasaan kampus Indonesia — bukan chatbot generik.'
				})}
			</div>
		</div>
	</section>

	<!-- CTA Section -->
	<section class="py-16 md:py-24 bg-ink text-paper">
		<div class="max-w-2xl mx-auto px-4 text-center">
			<h2 class="font-display text-3xl md:text-4xl font-semibold mb-4">Siap belajar lebih efisien?</h2>
			<p class="text-margin/30 mb-8 text-lg">Gabung ribuan mahasiswa yang sudah menggunakan StudiQ untuk tugas dan skripsi mereka.</p>
			<a href="/register" class="btn-primary text-lg px-8 py-3 bg-highlight text-ink hover:bg-highlight/90">
				Daftar Sekarang — Gratis
			</a>
		</div>
	</section>

	<!-- Footer -->
	<footer class="py-8 border-t border-margin/20">
		<div class="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-margin/50">
			<p class="font-display text-lg">StudiQ</p>
			<div class="flex items-center gap-6">
				<a href="/settings/billing" class="hover:text-ink transition-colors">Harga</a>
				<a href="/privacy" class="hover:text-ink transition-colors">Kebijakan Privasi</a>
				<a href="/terms" class="hover:text-ink transition-colors">Syarat Ketentuan</a>
			</div>
		</div>
	</footer>
</main>