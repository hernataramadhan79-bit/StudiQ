<script lang="ts">
	import { page } from '$app/stores';
	import { userStore, clearUser } from '$lib/client/stores/auth';
	import { usageRemaining } from '$lib/client/stores/usage';
	import { showToast } from '$lib/client/stores/toast';
	import { goto } from '$app/navigation';
	import { supabase } from '$lib/client/db/supabase';
	import UsageMeter from './UsageMeter.svelte';
	import UpgradeBanner from './UpgradeBanner.svelte';

	interface Props {
		user: import('$lib/types/database').Database['public']['Tables']['users']['Row'];
		tier: 'free' | 'premium';
	}

	let { user, tier }: Props = $props();

	let showUserMenu = false;
	let showMobileMenu = false;

	async function handleSignOut() {
		await supabase.auth.signOut();
		clearUser();
		goto('/');
	}

	const navItems = [
		{ href: '/dashboard', label: 'Beranda', icon: 'home' },
		{ href: '/brainstorm/new', label: 'Brainstorm', icon: 'brainstorm' },
		{ href: '/feedback', label: 'Feedback Draft', icon: 'feedback' },
		{ href: '/references', label: 'Referensi', icon: 'references' },
		{ href: '/summarize', label: 'Materi & Flashcard', icon: 'summarize' },
	];

	function getIcon(name: string) {
		const icons: Record<string, string> = {
			home: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>',
			brainstorm: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.734-.988-2.386l-.548-.547z" /></svg>',
			feedback: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>',
			references: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>',
			summarize: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>',
		};
		return icons[name] ?? '';
	}
</script>

<header class="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b border-margin/20">
	<!-- Mobile top bar -->
	<div class="lg:hidden flex items-center justify-between h-16 px-4">
		<button
			onclick={() => showMobileMenu = !showMobileMenu}
			class="p-2 rounded-lg hover:bg-margin/10 focus-ring"
			aria-label="Menu navigasi"
			aria-expanded={showMobileMenu}
		>
			<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				{#if showMobileMenu}
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				{:else}
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
				{/if}
			</svg>
		</button>

		<a href="/dashboard" class="font-display text-xl font-semibold text-ink">StudiQ</a>

		<div class="w-12" />
	</div>

	<!-- Mobile drawer -->
	{#if showMobileMenu}
	<div class="lg:hidden fixed inset-0 z-50 bg-ink/50" onclick={() => showMobileMenu = false}>
		<nav class="fixed left-0 top-0 h-full w-[80vw] max-w-sm bg-paper shadow-xl p-4" onclick={(e) => e.stopPropagation()}>
			<div class="flex items-center justify-between mb-6">
				<span class="font-display text-xl font-semibold">Navigasi</span>
				<button onclick={() => showMobileMenu = false} class="p-2" aria-label="Tutup">✕</button>
			</div>
			<ul class="space-y-2">
				{#each navItems as item}
				<li>
					<a
						href={item.href}
						class="flex items-center gap-3 px-3 py-2 rounded-lg text-margin hover:bg-margin/10 font-medium
								{$page.url.pathname.startsWith(item.href) ? 'bg-margin/10 text-ink' : ''}"
						onclick={() => showMobileMenu = false}
					>
						{@html getIcon(item.icon)}
						<span>{item.label}</span>
					</a>
				</li>
				{/each}
			</ul>
			<div class="mt-6 pt-4 border-t border-margin/20">
				<UsageMeter />
				{#if tier === 'free'}
				<UpgradeBanner />
				{/if}
				<hr class="my-4 border-margin/20" />
				<button
					onclick={handleSignOut}
					class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-alert hover:bg-alert/10 font-medium"
				>
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
					</svg>
					Keluar
				</button>
			</div>
		</nav>
	</div>
	{/if}

	<!-- Desktop header -->
	<div class="hidden lg:flex items-center justify-between h-16 px-6">
		<a href="/dashboard" class="font-display text-2xl font-semibold text-ink">StudiQ</a>

		<nav class="flex items-center gap-1">
			{#each navItems as item}
			<a
				href={item.href}
				class="px-3 py-2 rounded-lg text-sm font-medium text-margin hover:bg-margin/10 hover:text-ink transition-colors
						{$page.url.pathname.startsWith(item.href) ? 'bg-margin/10 text-ink' : ''}"
			>
				{item.label}
			</a>
			{/each}
		</nav>

		<div class="flex items-center gap-4">
			<UsageMeter />
			{#if tier === 'free'}
			<UpgradeBanner />
			{/if}

			<!-- User menu -->
			<div class="relative">
				<button
					onclick={() => showUserMenu = !showUserMenu}
					class="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-margin/10 focus-ring"
					aria-expanded={showUserMenu}
					aria-haspopup="true"
				>
					<div class="w-8 h-8 rounded-full bg-margin/10 flex items-center justify-center">
						<span class="text-sm font-medium text-margin">{user.full_name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? 'U'}</span>
					</div>
					<span class="hidden sm:block text-sm font-medium">{user.full_name ?? 'Pengguna'}</span>
					<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
					</svg>
				</button>

				{#if showUserMenu}
				<div class="absolute right-0 mt-2 w-56 bg-paper border border-margin/20 rounded-xl shadow-lg py-2 animate-fade-in">
					<div class="px-4 py-3 border-b border-margin/20">
						<p class="text-sm font-medium">{user.full_name ?? 'Tanpa nama'}</p>
						<p class="text-xs text-margin/60 truncate">{user.email}</p>
						<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
							{tier === 'premium' ? 'bg-correct/10 text-correct' : 'bg-margin/10 text-margin'}">
							{tier === 'premium' ? 'Premium' : 'Gratis'}
						</span>
					</div>
					<a href="/settings" class="flex items-center gap-2 px-4 py-2 text-sm text-margin hover:bg-margin/10">Pengaturan</a>
					<a href="/settings/billing" class="flex items-center gap-2 px-4 py-2 text-sm text-margin hover:bg-margin/10">Langganan</a>
					<hr class="my-2 border-margin/20" />
					<button
						onclick={handleSignOut}
						class="w-full flex items-center gap-2 px-4 py-2 text-sm text-alert hover:bg-alert/10"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
						</svg>
						Keluar
					</button>
				</div>
				{/if}
			</div>
		</div>
	</div>
</header>