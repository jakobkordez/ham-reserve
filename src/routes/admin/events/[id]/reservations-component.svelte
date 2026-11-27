<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import ReservationStatusPill from '$lib/components/reservation-status-pill.svelte';
	import type { Event } from '$lib/interfaces/event.interface';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { getUTCDateString, getUTCDMString, getUTCTimeString } from '$lib/util/date.util';
	import { getReservationStatus } from '$lib/util/status.util';
	import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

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
			return `${t(r.startDateTime)} – ${t(r.endDateTime)}`;
		return `${t(r.startDateTime)} – ${getUTCDMString(r.endDateTime)} ${t(r.endDateTime)}`;
	}

	const now = new Date();
</script>

<section class="panel overflow-hidden">
	<div class="panel-header">
		<h2 class="section-title">Rezervacije</h2>
		{#if reservations}
			<span class="font-mono text-sm text-base-content/55">{reservations.length}</span>
		{/if}
	</div>

	{#if !reservations}
		<Loading class="py-8" />
	{:else}
		<div class="overflow-x-auto">
			<table class="table">
				<thead>
					<tr class="border-base-300 text-xs text-base-content/55">
						<th>Operater</th>
						<th>Termin (UTC)</th>
						<th>Pasovi in načini</th>
						<th>Status</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each reservations as reservation (reservation._id)}
						{@const user = users?.get(reservation.user)}
						<tr class="border-base-300 transition-colors hover:bg-base-200/60">
							<td>
								{#if user}
									<div class="font-callsign">{user.username}</div>
									<div class="text-xs text-base-content/55">{user.name}</div>
								{:else}
									<span class="inline-block h-4 w-16 animate-pulse rounded bg-base-300"></span>
								{/if}
							</td>
							<td class="whitespace-nowrap font-mono text-sm">
								{getUTCDateString(reservation.startDateTime)}
								<div class="text-base-content/55">{timeRange(reservation)}</div>
							</td>
							<td>
								<div class="flex flex-wrap gap-1">
									{#each reservation.bands as band}
										<span class="tag">{band}</span>
									{/each}
									{#each reservation.modes as mode}
										<span class="tag border-primary/25 bg-primary/10 text-primary">{mode}</span>
									{/each}
								</div>
							</td>
							<td><ReservationStatusPill status={getReservationStatus(reservation, now)} /></td>
							<td class="text-right">
								<a
									href="/reservation/{reservation._id}"
									class="btn btn-square btn-ghost btn-sm"
									aria-label="Odpri rezervacijo"
								>
									<Fa icon={faChevronRight} class="text-xs" />
								</a>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="5" class="py-10 text-center text-sm text-base-content/55">
								Ni rezervacij.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>
