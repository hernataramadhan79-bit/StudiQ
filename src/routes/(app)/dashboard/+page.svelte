<script lang="ts">
	import { userStore } from '$lib/client/stores/auth';
	import { usageRemaining, fetchUsage } from '$lib/client/stores/usage';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { supabase } from '$lib/client/db/supabase';
	import UsageMeter from '$lib/client/components/UsageMeter.svelte';
	import UpgradeBanner from '$lib/client/components/UpgradeBanner.svelte';
	import EmptyState from '$lib/client/components/EmptyState.svelte';

	onMount(async () => {
		if ($userStore) {
			await fetchUsage($userStore.id);
		}
	});

	function QuickActionCard({ icon, title, description, href, remaining, total, unit }: {
		icon: string; title: string; description: string; href: string;
		remaining: number; total: number; unit: string;
	}) {
		const icons: Record<string, string> = {
			brainstorm: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.734-.988-2.386l-.548-.547z" /></svg>',
			feedback: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>',
			references: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>',
			summarize: '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>',
		};

		const pct = total > 0 ? Math.round((remaining / total) * 100) : 0;
		const isLow = pct <= 20;
		const isZero = remaining === 0;

		return `
			<a href="${href}" class="card-base p-4 hover:border-highlight/50 transition-colors">
				<div class="flex-shrink-0 w-12 h-12 rounded-xl bg-margin/10 flex items-center justify-center text-margin mb-3">
					${icons[icon] ?? icons.brainstorm}
				</div>
				<h3 class="font-semibold mb-1">${title}</h3>
				<p class="text-sm text-margin/60 mb-3">${description}</p>
				<div class="flex items-center justify-between text-xs">
					<span class="text-margin/50">Sisa: ${remaining}/${total} ${unit}</span>
					<div class="w-24 h-1.5 bg-margin/10 rounded-full overflow-hidden">
						<div class="h-full rounded-full ${isZero ? 'bg-alert' : isLow ? 'bg-highlight' : 'bg-correct'}" style="width: ${pct}%"></div>
					</div>
				</div>
			</a>
		`;
	}

	function RecentSessions() {
		return `
			<div class="text-center py-8 text-margin/50">
				<svg class="w-12 h-12 mx-auto mb-3 text-margin/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
				</svg>
				<p>Belum ada sesi brainstorm</p>
				<a href="/brainstorm/new" class="btn-primary mt-4 inline-block">Mulai yang pertama</a>
			</div>
		`;
	}

	function RecentDocuments() {
		return `
			<div class="text-center py-8 text-margin/50">
				<svg class="w-12 h-12 mx-auto mb-3 text-margin/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
				</svg>
				<p>Belum ada dokumen diunggah</p>
				<a href="/feedback" class="btn-primary mt-4 inline-block">Upload yang pertama</a>
			</div>
		`;
	}
</script>

<div class="space-y-8">
	<!-- Welcome Header -->
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="font-display text-2xl md:text-3xl font-semibold">Selamat datang, {$userStore?.full_name ?? 'Mahasiswa'}!</h1>
			<p class="text-margin/60 mt-1">Apa yang ingin kamu kerjakan hari ini?</p>
		</div>
		<UsageMeter />
	</div>

	<!-- Quick Actions -->
	<section>
		<h2 class="font-display text-xl font-semibold mb-4">Mulai Cepat</h2>
		<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
			{@html QuickActionCard({
				icon: 'brainstorm',
				title: 'Brainstorm Ide',
				description: 'Bangkitkan ide tugas & pertanyaan riset',
				href: '/brainstorm/new',
				remaining: $usageRemaining.brainstorm,
				total: 20,
				unit: 'pesan/hari'
			})}
			{@html QuickActionCard({
				icon: 'feedback',
				title: 'Feedback Draft',
				description: 'Dapatkan review terstruktur pada tulisanmu',
				href: '/feedback',
				remaining: $usageRemaining.feedback,
				total: 3,
				unit: 'x/bulan'
			})}
			{@html QuickActionCard({
				icon: 'references',
				title: 'Cari Referensi',
				description: 'Temukan jurnal & sitasi otomatis APA/MLA',
				href: '/references',
				remaining: $usageRemaining.search,
				total: 5,
				unit: 'x/bulan'
			})}
			{@html QuickActionCard({
				icon: 'summarize',
				title: 'Rangkum Materi',
				description: 'Upload slide → dapatkan rangkuman & flashcard',
				href: '/summarize',
				remaining: $usageRemaining.summarize,
				total: 2,
				unit: 'doc/bulan'
			})}
		</div>
	</section>

	<!-- Recent Activity -->
	<div class="grid lg:grid-cols-2 gap-6">
		<!-- Recent Chat Sessions -->
		<section class="card-base p-6">
			<div class="flex items-center justify-between mb-4">
				<h2 class="font-display text-lg font-semibold">Brainstorm Terbaru</h2>
				<a href="/brainstorm/new" class="text-sm text-margin hover:text-ink font-medium">Lihat semua →</a>
			</div>
			{@html RecentSessions()}
		</section>

		<!-- Recent Documents -->
		<section class="card-base p-6">
			<div class="flex items-center justify-between mb-4">
				<h2 class="font-display text-lg font-semibold">Dokumen Terbaru</h2>
				<a href="/feedback" class="text-sm text-margin hover:text-ink font-medium">Lihat semua →</a>
			</div>
			{@html RecentDocuments()}
		</section>
	</div>

	{#if $userStore?.tier === 'free'}
	<UpgradeBanner />
	{/if}
</div>