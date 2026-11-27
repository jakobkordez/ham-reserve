<script lang="ts">
	import { page } from '$app/stores';
</script>

<div class="container flex flex-col items-center gap-4 py-24 text-center">
	<div class="font-mono text-7xl font-medium tracking-tight text-base-content/25">
		{$page.status}
	</div>
	<h1 class="text-2xl font-semibold tracking-tight">
		{$page.status === 404 ? 'Stran ne obstaja' : 'Prišlo je do napake'}
	</h1>
	<p class="muted max-w-md">
		{$page.status === 404
			? 'Povezava je napačna ali pa je bila stran odstranjena.'
			: ($page.error?.message ?? 'Poskusi znova čez nekaj trenutkov.')}
	</p>
	<a href="/" class="btn btn-primary mt-2">Na seznam dogodkov</a>
</div>
