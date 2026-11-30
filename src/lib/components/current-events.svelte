<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import type { Event } from '$lib/interfaces/event.interface';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { getUTCDateString } from '$lib/util/date.util';
	import { getEventStatus, type EventStatus } from '$lib/util/status.util';
	import { onMount } from 'svelte';
	import EventStatusTag from './event-status.svelte';
	import Loading from './loading.svelte';
	import PrivateTag from './private-tag.svelte';
	import ProgressBar from './progress-bar.svelte';

	let events = $state<Event[]>();
	let failed = $state(false);

	const now = createTimeState(30_000);
	const order: Record<EventStatus, number> = { live: 0, upcoming: 1, open: 2, ended: 3 };

	onMount(() => {
		apiFunctions
			.getCurrentEvents()
			.then((res) => {
				const t = new Date();
				events = res.sort((a, b) => order[getEventStatus(a, t)] - order[getEventStatus(b, t)]);
			})
			.catch((e) => {
				console.error(e);
				failed = true;
			});
	});
</script>

{#if failed}
	<p class="text-error">Dogodkov ni bilo mogoče naložiti.</p>
{:else if events === undefined}
	<Loading />
{:else if events.length === 0}
	<p class="muted">Ni aktivnih dogodkov.</p>
{:else}
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each events as event (event._id)}
			{@const status = getEventStatus(event, now.time)}
			<a
				href="/event/{event._id}"
				class="card-box flex flex-col gap-3 p-5 transition-colors hover:border-base-content/25 {status ===
				'ended'
					? 'opacity-60'
					: ''}"
			>
				<div class="flex items-start justify-between gap-3">
					<h2 class="font-callsign text-xl">{event.callsign}</h2>
					<div class="flex gap-1.5">
						{#if event.isPrivate}
							<PrivateTag />
						{/if}
						<EventStatusTag {status} />
					</div>
				</div>

				{#if event.description}
					<p class="line-clamp-2 text-sm text-base-content/70">{event.description}</p>
				{/if}

				{#if event.fromDateTime || event.toDateTime}
					<div class="mt-auto pt-1">
						<div class="font-mono text-xs text-base-content/60">
							{event.fromDateTime ? getUTCDateString(event.fromDateTime) : '…'} – {event.toDateTime
								? getUTCDateString(event.toDateTime)
								: '…'}
						</div>
						{#if status === 'live' && event.fromDateTime && event.toDateTime}
							<ProgressBar start={event.fromDateTime} end={event.toDateTime} class="mt-2" />
						{/if}
					</div>
				{/if}
			</a>
		{/each}
	</div>
{/if}
