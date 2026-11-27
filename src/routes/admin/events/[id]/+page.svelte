<script lang="ts">
	import BackLink from '$lib/components/back-link.svelte';
	import EventDates from '$lib/components/event-dates.svelte';
	import EventStatusPill from '$lib/components/event-status-pill.svelte';
	import Loading from '$lib/components/loading.svelte';
	import PrivateTag from '$lib/components/private-tag.svelte';
	import { getEventStatus } from '$lib/util/status.util';
	import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import type { PageData } from './$types';
	import AccessComponent from './access-component.svelte';
	import ReservationsComponent from './reservations-component.svelte';

	let { data }: { data: PageData } = $props();
</script>

{#await data.event}
	<Loading />
{:then event}
	<div class="flex flex-col gap-8">
		<header class="flex flex-col gap-5">
			<BackLink href="/admin/events" label="Vsi dogodki" />

			<div class="flex flex-wrap items-start justify-between gap-4">
				<div class="flex min-w-0 flex-col gap-3">
					<div class="flex flex-wrap items-center gap-2">
						<EventStatusPill status={getEventStatus(event, new Date())} />
						{#if event.isPrivate}
							<PrivateTag />
						{/if}
					</div>
					<div>
						<h1 class="font-callsign break-all text-4xl">{event.callsign}</h1>
						<div class="mt-1 font-mono text-xs text-base-content/45">ID {event._id}</div>
					</div>
					{#if event.description}
						<p class="muted max-w-3xl">{event.description}</p>
					{/if}
				</div>

				<a href="/event/{event._id}" class="btn btn-surface btn-sm">
					<Fa icon={faArrowUpRightFromSquare} class="text-xs" />
					Javna stran
				</a>
			</div>

			<div class="panel panel-body">
				<EventDates {event} />
			</div>
		</header>

		<AccessComponent {event} />

		<ReservationsComponent {event} />
	</div>
{:catch}
	<div class="flex flex-col items-center gap-4 py-16 text-center">
		<h2 class="text-xl font-semibold tracking-tight">Dogodek ne obstaja</h2>
		<a href="/admin/events" class="btn btn-primary btn-sm">Vsi dogodki</a>
	</div>
{/await}
