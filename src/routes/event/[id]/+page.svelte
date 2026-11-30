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

<div class="container py-8">
	{#await data.event}
		<Loading />
	{:then event}
		<EventComponent {event} />
	{:catch}
		<div class="py-16 text-center">
			<h1 class="text-2xl font-bold">Dogodek ne obstaja</h1>
			<a href="/" class="btn btn-surface btn-sm mt-6">Na seznam dogodkov</a>
		</div>
	{/await}
</div>
