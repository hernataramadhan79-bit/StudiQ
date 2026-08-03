<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { supabase } from '$lib/client/db/supabase';
	import { userStore } from '$lib/client/stores/auth';
	import { usageRemaining, incrementUsage } from '$lib/client/stores/usage';
	import { showToast } from '$lib/client/stores/toast';
	import ChatBubble from '$lib/client/components/ChatBubble.svelte';
	import ChatInput from '$lib/client/components/ChatInput.svelte';
	import EmptyState from '$lib/client/components/EmptyState.svelte';

	let sessionId = $page.params.id;
	let session: any = null;
	let messages: any[] = [];
	let loading = true;
	let sending = false;
	let abortController: AbortController | null = null;

	onMount(async () => {
		await loadSession();
	});

	async function loadSession() {
		loading = true;
		try {
			const { data: sessionData, error: sessionError } = await supabase
				.from('chat_sessions')
				.select('*')
				.eq('id', sessionId)
				.eq('user_id', $userStore!.id)
				.single();

			if (sessionError) throw sessionError;
			session = sessionData;

			const { data: messagesData, error: messagesError } = await supabase
				.from('chat_messages')
				.select('*')
				.eq('session_id', sessionId)
				.order('created_at', { ascending: true });

			if (messagesError) throw messagesError;
			messages = messagesData ?? [];
		} catch (e: any) {
			showToast({ type: 'error', message: 'Gagal memuat sesi' });
			goto('/brainstorm/new');
		} finally {
			loading = false;
		}
	}

	async function handleSendMessage(content: string) {
		if (!content.trim() || sending) return;
		if ($usageRemaining.brainstorm <= 0) {
			showToast({ type: 'warning', message: 'Kuota brainstorm harian habis. Upgrade ke Premium untuk unlimited.' });
			return;
		}

		sending = true;
		const userMessage = { id: crypto.randomUUID(), role: 'user' as const, content, created_at: new Date().toISOString() };
		messages = [...messages, userMessage];

		try {
			const { error } = await supabase.from('chat_messages').insert({
				session_id: sessionId,
				role: 'user',
				content,
			});
			if (error) throw error;

			abortController = new AbortController();
			const response = await fetch(`/api/brainstorm`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ sessionId, messages: [...messages, userMessage] }),
				signal: abortController.signal,
			});

			if (!response.ok) throw new Error('Gagal mendapatkan respons AI');

			const reader = response.body?.getReader();
			const decoder = new TextDecoder();
			let aiContent = '';
			let aiMessageId = crypto.randomUUID();
			let aiMessageIndex = messages.length;

			messages = [...messages, { id: aiMessageId, role: 'assistant', content: '', created_at: new Date().toISOString(), streaming: true }];

			while (reader) {
				const { done, value } = await reader.read();
				if (done) break;
				const chunk = decoder.decode(value, { stream: true });
				aiContent += chunk;
				messages = messages.map((m, i) => i === aiMessageIndex ? { ...m, content: aiContent } : m);
			}

			messages = messages.map((m, i) => i === aiMessageIndex ? { ...m, content: aiContent, streaming: false } : m);

			await supabase.from('chat_messages').insert({
				session_id: sessionId,
				role: 'assistant',
				content: aiContent,
			});

			await supabase.from('chat_sessions').update({ updated_at: new Date().toISOString() }).eq('id', sessionId);
			await incrementUsage($userStore!.id, 'brainstorm');

		} catch (e: any) {
			if (e.name !== 'AbortError') {
				showToast({ type: 'error', message: e.message ?? 'Gagal mengirim pesan' });
				messages = messages.filter(m => m.id !== userMessage.id);
			}
		} finally {
			sending = false;
		}
	}

	function handleNewSession() {
		goto('/brainstorm/new');
	}

	onDestroy(() => {
		abortController?.abort();
	});
</script>

<div class="flex flex-col h-[calc(100vh-4rem)]">
	<!-- Session Header -->
	<div class="flex items-center justify-between p-4 border-b border-margin/20 bg-paper/50 sticky top-0 z-10">
		<div class="flex items-center gap-3">
			<button
				on:click={handleNewSession}
				class="p-2 rounded-lg hover:bg-margin/10 focus-ring lg:hidden"
				aria-label="Sesi baru"
			>
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
				</svg>
			</button>
			<div>
				<h1 class="font-display text-lg font-semibold truncate max-w-xs">{session?.title ?? 'Memuat...'}</h1>
				<p class="text-xs text-margin/50">Brainstorm Akademik</p>
			</div>
		</div>
		<div class="flex items-center gap-2">
			<span class="text-xs text-margin/50 hidden sm:block">Sisa: {$usageRemaining.brainstorm}/20 hari</span>
		</div>
	</div>

	<!-- Messages -->
	<div class="flex-1 overflow-y-auto p-4 space-y-6" id="messages">
		{#if loading}
		<div class="flex items-center justify-center h-full">
			<div class="animate-spin rounded-full h-8 w-8 border-3 border-margin border-t-transparent" />
		</div>
		{:else if messages.length === 0}
		<EmptyState
			icon="chat"
			title="Belum ada percakapan"
			description="Mulai ketik pesan di bawah untuk memulai brainstorm dengan AI."
		/>
		{:else}
		{#each messages as message (message.id)}
		<ChatBubble
			role={message.role}
			content={message.content}
			streaming={message.streaming}
		/>
		{/each}
		{/if}

		{#if sending}
		<div class="flex justify-start">
			<ChatBubble role="assistant" content="" streaming={true} />
		</div>
		{/if}
	</div>

	<!-- Input -->
	<div class="p-4 border-t border-margin/20 bg-paper/50 sticky bottom-0">
		<ChatInput
			on:send={handleSendMessage}
			disabled={sending || $usageRemaining.brainstorm <= 0}
			placeholder={$usageRemaining.brainstorm <= 0 ? 'Kuota harian habis. Upgrade ke Premium.' : 'Ketik pesan... (Enter: kirim, Shift+Enter: baris baru)'}
		/>
	</div>
</div>