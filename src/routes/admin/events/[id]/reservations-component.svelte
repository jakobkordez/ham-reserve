<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import ReservationStatus from '$lib/components/reservation-status.svelte';
	import type { Event } from '$lib/interfaces/event.interface';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { getUTCDateString, getUTCDMString, getUTCTimeString } from '$lib/util/date.util';
	import { getReservationStatus } from '$lib/util/status.util';

	const { event }: { event: Event } = $props();

	const auth = getAuthContext();

	let reservations = $state<Reservation[]>();
	let users = $state<Map<string, User>>();

	$effect(() => {
		apiFunctions
			.getReservationsForEvent(event._id)
			.then((res) => {
				reservations = res.sort((a, b) => b.startDateTime.valueOf() - a.startDateTime.valueOf());
				const u = new Set<string>(res.map((r) => r.user));
				auth.getAccessToken().then((token) => {
					if (!token) return;
					apiFunctions
						.getManyUsers(token, Array.from(u))
						.then((res) => {
							users = new Map(res.map((u) => [u._id, u]));
						})
						.catch(console.error);
				});
			})
			.catch(console.error);
	});

	function timeRange(r: Reservation) {
		const t = getUTCTimeString;
		if (getUTCDateString(r.startDateTime) === getUTCDateString(r.endDateTime))
			return `${t(r.startDateTime)}–${t(r.endDateTime)}`;
		return `${t(r.startDateTime)} – ${getUTCDMString(r.endDateTime)} ${t(r.endDateTime)}`;
	}

	const now = new Date();
</script>

<section class="card-box overflow-hidden">
	<div class="card-title-row">
		<h2>Rezervacije</h2>
	</div>

	{#if !reservations}
		<Loading class="py-8" />
	{:else if reservations.length === 0}
		<p class="muted px-5 pb-5 pt-3 sm:px-6">Ni rezervacij.</p>
	{:else}
		<div class="overflow-x-auto">
			<table class="data-table mt-3">
				<thead>
					<tr>
						<th>Operater</th>
						<th>Termin (UTC)</th>
						<th>Pasovi</th>
						<th>Načini</th>
						<th>Stanje</th>
					</tr>
				</thead>
				<tbody>
					{#each reservations as reservation (reservation._id)}
						{@const user = users?.get(reservation.user)}
						<tr>
							<td class="whitespace-nowrap">
								{#if user}
									<span class="font-callsign" title={user.name}>{user.username}</span>
								{:else}
									<span class="text-base-content/40">…</span>
								{/if}
							</td>
							<td class="whitespace-nowrap font-mono">
								<a href="/reservation/{reservation._id}" class="hover:underline">
									{getUTCDateString(reservation.startDateTime)}
									<span class="text-base-content/55">{timeRange(reservation)}</span>
								</a>
							</td>
							<td class="font-mono">{reservation.bands.join(', ')}</td>
							<td class="font-mono">{reservation.modes.join(', ')}</td>
							<td><ReservationStatus status={getReservationStatus(reservation, now)} /></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>
