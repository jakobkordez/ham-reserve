<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import EventStatusPill from '$lib/components/event-status-pill.svelte';
	import Loading from '$lib/components/loading.svelte';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { getUTCDateString, getUTCTimeString } from '$lib/util/date.util';
	import { getEventStatus } from '$lib/util/status.util';
	import { faChevronRight, faLock, faPlus } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	const auth = getAuthContext();

	const eventsP = auth
		.getAccessToken()
		.then((token) => {
			if (!token) return [];
			return apiFunctions.getAllEvents(token);
		})
		.then((events) => {
			return events.sort((a, b) => b.createdAt.valueOf() - a.createdAt.valueOf());
		});

	const now = new Date();
</script>

{#snippet when(date: Date | undefined)}
	{#if date}
		{getUTCDateString(date)}
		<span class="text-base-content/50">{getUTCTimeString(date)}</span>
	{:else}
		<span class="text-base-content/40">—</span>
	{/if}
{/snippet}

<section class="flex flex-col gap-4">
	<div class="flex items-end justify-between gap-3">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Dogodki</h1>
			{#await eventsP then events}
				<p class="mt-0.5 text-sm text-base-content/60">Skupaj {events.length}</p>
			{/await}
		</div>

		<a href="/admin/events/create" class="btn btn-primary btn-sm">
			<Fa icon={faPlus} class="text-xs" />
			Nov dogodek
		</a>
	</div>

	{#await eventsP}
		<Loading />
	{:then events}
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="table">
					<thead>
						<tr class="border-base-300 text-xs text-base-content/55">
							<th>Klicni znak</th>
							<th>Status</th>
							<th>Začetek</th>
							<th>Konec</th>
							<th class="text-right">Aktivatorji</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each events as event (event._id)}
							<tr class="border-base-300 transition-colors hover:bg-base-200/60">
								<td>
									<a
										href="/admin/events/{event._id}"
										class="font-callsign inline-flex items-center gap-2 text-lg hover:text-primary"
									>
										{event.callsign}
										{#if event.isPrivate}
											<Fa icon={faLock} class="text-xs text-base-content/40" />
										{/if}
									</a>
								</td>
								<td><EventStatusPill status={getEventStatus(event, now)} /></td>
								<td class="whitespace-nowrap font-mono text-sm"
									>{@render when(event.fromDateTime)}</td
								>
								<td class="whitespace-nowrap font-mono text-sm">{@render when(event.toDateTime)}</td
								>
								<td class="text-right font-mono text-sm">{event.access.length}</td>
								<td class="text-right">
									<a
										href="/admin/events/{event._id}"
										class="btn btn-square btn-ghost btn-sm"
										aria-label="Odpri {event.callsign}"
									>
										<Fa icon={faChevronRight} class="text-xs" />
									</a>
								</td>
							</tr>
						{:else}
							<tr>
								<td colspan="6" class="py-10 text-center text-sm text-base-content/55">
									Ni dogodkov.
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/await}
</section>
