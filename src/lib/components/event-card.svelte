<script lang="ts">
	import type { Event } from '$lib/interfaces/event.interface';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import EventDates from './event-dates.svelte';
	import EventStatusPill from './event-status-pill.svelte';
	import PrivateTag from './private-tag.svelte';
	import { getEventStatus } from '$lib/util/status.util';

	let { event }: { event: Event } = $props();

	const now = createTimeState(30_000);
	const status = $derived(getEventStatus(event, now.time));
</script>

<a
	href="/event/{event._id}"
	class="panel group flex h-full flex-col gap-5 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary {status ===
	'ended'
		? 'opacity-75 hover:opacity-100'
		: ''}"
>
	<div class="flex items-center gap-2">
		<EventStatusPill {status} />
		{#if event.isPrivate}
			<PrivateTag />
		{/if}
		<Fa
			icon={faArrowRight}
			class="ml-auto text-sm text-base-content/30 transition group-hover:translate-x-0.5 group-hover:text-primary"
		/>
	</div>

	<div>
		<h3 class="font-callsign text-2xl">{event.callsign}</h3>
		{#if event.description}
			<p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-base-content/70">
				{event.description}
			</p>
		{:else}
			<p class="mt-1.5 text-sm italic text-base-content/45">Brez opisa</p>
		{/if}
	</div>

	<EventDates {event} class="mt-auto" compact />
</a>
