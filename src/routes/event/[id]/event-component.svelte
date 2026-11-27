<script lang="ts">
	import BackLink from '$lib/components/back-link.svelte';
	import EventDates from '$lib/components/event-dates.svelte';
	import EventStatusPill from '$lib/components/event-status-pill.svelte';
	import PrivateTag from '$lib/components/private-tag.svelte';
	import { Role } from '$lib/enums/role.enum';
	import type { Event } from '$lib/interfaces/event.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { getEventStatus } from '$lib/util/status.util';
	import { faCircleInfo, faPen } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import FreeDatesComponent from './free-dates-component.svelte';
	import MyReservations from './reserve/my-reservations.svelte';
	import ReserveComponent from './reserve/reserve-component.svelte';

	const { event }: { event: Event } = $props();

	const auth = getAuthContext();
	const now = createTimeState(30_000);
</script>

<div class="flex flex-col gap-8">
	<header class="flex flex-col gap-6">
		<BackLink href="/" label="Vsi dogodki" />

		<div class="flex flex-wrap items-start justify-between gap-4">
			<div class="flex min-w-0 flex-col gap-3">
				<div class="flex flex-wrap items-center gap-2">
					<EventStatusPill status={getEventStatus(event, now.time)} />
					{#if event.isPrivate}
						<PrivateTag />
					{/if}
				</div>
				<h1 class="font-callsign break-all text-4xl sm:text-5xl">{event.callsign}</h1>
				{#if event.description}
					<p class="muted max-w-3xl text-base leading-relaxed sm:text-lg">{event.description}</p>
				{/if}
			</div>

			{#if auth.user?.roles.includes(Role.Admin)}
				<a href="/admin/events/{event._id}" class="btn btn-surface btn-sm">
					<Fa icon={faPen} class="text-xs" />
					Upravljaj
				</a>
			{/if}
		</div>

		<div class="panel panel-body">
			<EventDates {event} />
		</div>
	</header>

	<FreeDatesComponent {event} />

	{#if auth.user && event.access.includes(auth.user._id)}
		<ReserveComponent {event} />

		<section class="panel overflow-hidden">
			<div class="panel-header">
				<h2 class="section-title">Moje rezervacije</h2>
			</div>
			<MyReservations eventId={event._id} />
		</section>
	{:else if auth.user === null}
		<div
			class="panel flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
		>
			<div>
				<div class="font-semibold">Želiš rezervirati termin?</div>
				<p class="muted mt-1 text-sm">
					Prijavi se s svojim klicnim znakom. Rezervirajo lahko operaterji, ki jim je organizator
					dodelil dostop.
				</p>
			</div>
			<a href="/login?redirect=/event/{event._id}" class="btn btn-primary shrink-0">
				Prijava za rezervacijo
			</a>
		</div>
	{:else if auth.user}
		<div class="panel flex items-start gap-3 p-5 sm:p-6">
			<Fa icon={faCircleInfo} class="mt-0.5 shrink-0 text-primary" />
			<div>
				<div class="font-semibold">Za ta dogodek nimaš dovoljenja za rezervacije</div>
				<p class="muted mt-1 text-sm">Za dostop se obrni na organizatorja dogodka.</p>
			</div>
		</div>
	{/if}
</div>
