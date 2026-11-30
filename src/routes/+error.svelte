<script lang="ts">
	import { page } from '$app/stores';
</script>

<div class="container py-16 text-center">
	<h1 class="text-2xl font-bold">
		{$page.status === 404 ? 'Stran ne obstaja' : 'Prišlo je do napake'}
	</h1>
	{#if $page.status !== 404 && $page.error?.message}
		<p class="muted mt-2">{$page.error.message}</p>
	{/if}
	<a href="/" class="btn btn-surface btn-sm mt-6">Na seznam dogodkov</a>
</div>
