<script lang="ts">
	import Loading from '$lib/components/loading.svelte';
	import type { PageData } from './$types';
	import EventComponent from './event-component.svelte';

	let { data }: { data: PageData } = $props();

	let title = $state('Ham Reserve');
	$effect(() => {
		data.event.then((event) => (title = `${event.callsign} · Ham Reserve`)).catch(() => {});
	});
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<div class="container py-8 sm:py-10">
	{#await data.event}
		<Loading />
	{:then event}
		<EventComponent {event} />
	{:catch}
		<div class="flex flex-col items-center gap-4 py-20 text-center">
			<div class="font-mono text-7xl font-medium tracking-tight text-base-content/25">404</div>
			<h1 class="text-2xl font-semibold tracking-tight">Dogodek ne obstaja</h1>
			<p class="muted">Dogodek je bil morda odstranjen ali pa je povezava napačna.</p>
			<a href="/" class="btn btn-primary mt-2">Na seznam dogodkov</a>
		</div>
	{/await}
</div>
