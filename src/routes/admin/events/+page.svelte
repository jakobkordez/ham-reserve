<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import EventStatusTag from '$lib/components/event-status.svelte';
	import Loading from '$lib/components/loading.svelte';
	import PrivateTag from '$lib/components/private-tag.svelte';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { getUTCDateString, getUTCTimeString } from '$lib/util/date.util';
	import { getEventStatus } from '$lib/util/status.util';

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
	const when = (d: Date | undefined) => (d ? `${getUTCDateString(d)} ${getUTCTimeString(d)}` : '—');
</script>

<section class="card-box overflow-hidden">
	<div class="card-title-row justify-end">
		<a href="/admin/events/create" class="btn btn-primary btn-sm">Nov dogodek</a>
	</div>

	{#await eventsP}
		<Loading />
	{:then events}
		<div class="overflow-x-auto">
			<table class="data-table mt-3">
				<thead>
					<tr>
						<th>Klicni znak</th>
						<th>Začetek (UTC)</th>
						<th>Konec (UTC)</th>
						<th class="text-right">Aktivatorji</th>
						<th>Stanje</th>
					</tr>
				</thead>
				<tbody>
					{#each events as event (event._id)}
						<tr>
							<td class="whitespace-nowrap">
								<a href="/admin/events/{event._id}" class="font-callsign hover:underline">
									{event.callsign}
								</a>
								{#if event.isPrivate}
									<span class="ml-1"><PrivateTag /></span>
								{/if}
							</td>
							<td class="whitespace-nowrap font-mono">{when(event.fromDateTime)}</td>
							<td class="whitespace-nowrap font-mono">{when(event.toDateTime)}</td>
							<td class="text-right font-mono">{event.access.length}</td>
							<td><EventStatusTag status={getEventStatus(event, now)} /></td>
						</tr>
					{:else}
						<tr>
							<td colspan="5" class="muted">Ni dogodkov.</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/await}
</section>
