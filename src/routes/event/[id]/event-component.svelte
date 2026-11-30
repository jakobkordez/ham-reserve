<script lang="ts">
	import BackLink from '$lib/components/back-link.svelte';
	import EventRange from '$lib/components/event-range.svelte';
	import EventStatusTag from '$lib/components/event-status.svelte';
	import PrivateTag from '$lib/components/private-tag.svelte';
	import { Role } from '$lib/enums/role.enum';
	import type { Event } from '$lib/interfaces/event.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { getEventStatus } from '$lib/util/status.util';
	import FreeDatesComponent from './free-dates-component.svelte';
	import MyReservations from './reserve/my-reservations.svelte';
	import ReserveComponent from './reserve/reserve-component.svelte';

	const { event }: { event: Event } = $props();

	const auth = getAuthContext();
	const now = createTimeState(30_000);
</script>

<div class="flex flex-col gap-6">
	<BackLink href="/" label="Dogodki" />

	<header>
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div class="flex flex-wrap items-center gap-3">
				<h1 class="font-callsign break-all text-3xl sm:text-4xl">{event.callsign}</h1>
				<EventStatusTag status={getEventStatus(event, now.time)} />
				{#if event.isPrivate}
					<PrivateTag />
				{/if}
			</div>
			{#if auth.user?.roles.includes(Role.Admin)}
				<a href="/admin/events/{event._id}" class="btn btn-surface btn-sm">Uredi</a>
			{/if}
		</div>

		{#if event.description}
			<p class="mt-2 max-w-2xl text-base-content/75">{event.description}</p>
		{/if}

		<EventRange {event} class="mt-4" />
	</header>

	<FreeDatesComponent {event} />

	{#if auth.user && event.access.includes(auth.user._id)}
		<ReserveComponent {event} />

		<section class="card-box overflow-hidden">
			<div class="card-title-row">
				<h2>Moje rezervacije</h2>
			</div>
			<MyReservations eventId={event._id} />
		</section>
	{:else if auth.user === null}
		<div class="card-box flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
			<span>Za rezervacijo se prijavi.</span>
			<a href="/login?redirect=/event/{event._id}" class="btn btn-primary btn-sm">Prijava</a>
		</div>
	{:else if auth.user}
		<div class="card-box px-5 py-4 text-base-content/70 sm:px-6">
			Nimaš dostopa do rezervacij za ta dogodek.
		</div>
	{/if}
</div>
