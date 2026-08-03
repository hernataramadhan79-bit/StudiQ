<script lang="ts">
	import '../../app.css';
	let { children } = $props();
</script>

<div class="min-h-screen bg-paper text-ink font-body flex items-center justify-center px-4 py-12">
	<div class="w-full max-w-md">
		{@render children()}
	</div>
</div>