<script lang="ts">
	import BackLink from '$lib/components/back-link.svelte';
	import EventRange from '$lib/components/event-range.svelte';
	import EventStatusTag from '$lib/components/event-status.svelte';
	import Loading from '$lib/components/loading.svelte';
	import PrivateTag from '$lib/components/private-tag.svelte';
	import { getEventStatus } from '$lib/util/status.util';
	import type { PageData } from './$types';
	import AccessComponent from './access-component.svelte';
	import ReservationsComponent from './reservations-component.svelte';

	let { data }: { data: PageData } = $props();
</script>

{#await data.event}
	<Loading />
{:then event}
	<div class="flex flex-col gap-6">
		<BackLink href="/admin/events" label="Dogodki" />

		<header>
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div class="flex flex-wrap items-center gap-3">
					<h1 class="font-callsign break-all text-3xl">{event.callsign}</h1>
					<EventStatusTag status={getEventStatus(event, new Date())} />
					{#if event.isPrivate}
						<PrivateTag />
					{/if}
				</div>
				<a href="/event/{event._id}" class="btn btn-surface btn-sm">Javna stran</a>
			</div>
			{#if event.description}
				<p class="mt-2 max-w-2xl text-base-content/75">{event.description}</p>
			{/if}
			<EventRange {event} class="mt-4" />
			<p class="mt-2 font-mono text-xs text-base-content/40">{event._id}</p>
		</header>

		<AccessComponent {event} />

		<ReservationsComponent {event} />
	</div>
{:catch}
	<div class="py-16 text-center">
		<h1 class="text-2xl font-bold">Dogodek ne obstaja</h1>
		<a href="/admin/events" class="btn btn-surface btn-sm mt-6">Dogodki</a>
	</div>
{/await}
