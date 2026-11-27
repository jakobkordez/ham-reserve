<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import type { Event } from '$lib/interfaces/event.interface';
	import { getEventStatus, type EventStatus } from '$lib/util/status.util';
	import { faCalendarXmark } from '@fortawesome/free-solid-svg-icons';
	import { onMount } from 'svelte';
	import Fa from 'svelte-fa';
	import EventCard from './event-card.svelte';
	import Loading from './loading.svelte';

	let events = $state<Event[]>();
	let failed = $state(false);

	const order: Record<EventStatus, number> = { live: 0, upcoming: 1, open: 2, ended: 3 };

	onMount(() => {
		apiFunctions
			.getCurrentEvents()
			.then((res) => {
				const now = new Date();
				events = res.sort((a, b) => order[getEventStatus(a, now)] - order[getEventStatus(b, now)]);
			})
			.catch((e) => {
				console.error(e);
				failed = true;
			});
	});
</script>

<section class="flex flex-col gap-4">
	<h2 class="text-xl font-semibold tracking-tight">Trenutni dogodki</h2>

	{#if failed}
		<div class="panel panel-body text-sm text-error">
			Dogodkov ni bilo mogoče naložiti. Osveži stran in poskusi znova.
		</div>
	{:else if events === undefined}
		<Loading />
	{:else if events.length === 0}
		<div class="panel flex flex-col items-center gap-2 px-6 py-14 text-center">
			<Fa icon={faCalendarXmark} class="mb-1 text-2xl text-base-content/30" />
			<div class="font-medium">Trenutno ni aktivnih dogodkov</div>
			<p class="muted max-w-sm text-sm">
				Dogodki se tukaj prikažejo teden dni pred začetkom in ostanejo vidni še teden po koncu.
			</p>
		</div>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each events as event (event._id)}
				<EventCard {event} />
			{/each}
		</div>
	{/if}
</section>
