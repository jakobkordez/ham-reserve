<script lang="ts">
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { getUTCDateString, getUTCDMString, getUTCTimeString } from '$lib/util/date.util';
	import { getReservationStatus } from '$lib/util/status.util';
	import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import ReservationStatusPill from './reservation-status-pill.svelte';

	let {
		reservations,
		pageSize = 5,
		eventNames
	}: {
		reservations: Reservation[];
		pageSize?: number;
		/** Event id → callsign. When given, each row shows its event. */
		eventNames?: Map<string, string>;
	} = $props();

	let page = $state(0);

	const now = createTimeState(10_000);

	const pageCount = $derived(Math.max(1, Math.ceil(reservations.length / pageSize)));
	const visible = $derived(reservations.slice(page * pageSize, (page + 1) * pageSize));

	function timeRange(r: Reservation) {
		const t = getUTCTimeString;
		if (getUTCDateString(r.startDateTime) === getUTCDateString(r.endDateTime))
			return `${t(r.startDateTime)} – ${t(r.endDateTime)}`;
		return `${t(r.startDateTime)} – ${getUTCDMString(r.endDateTime)} ${t(r.endDateTime)}`;
	}
</script>

{#if reservations.length === 0}
	<div class="px-5 py-10 text-center text-sm text-base-content/55 sm:px-6">Ni rezervacij.</div>
{:else}
	<ul class="divide-y divide-base-300">
		{#each visible as reservation (reservation._id)}
			<li>
				<a
					href="/reservation/{reservation._id}"
					class="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3.5 transition-colors hover:bg-base-200/70 sm:grid-cols-[minmax(0,17rem)_1fr_auto_auto] sm:px-6"
				>
					<div class="min-w-0">
						{#if eventNames}
							<div class="font-callsign truncate text-sm">
								{eventNames.get(reservation.event) ?? '…'}
							</div>
						{/if}
						<div class="font-mono text-sm">
							<span class="whitespace-nowrap">{getUTCDateString(reservation.startDateTime)}</span>
							<span class="whitespace-nowrap text-base-content/55">{timeRange(reservation)}</span>
						</div>
					</div>

					<div class="col-span-2 flex flex-wrap gap-1 sm:col-span-1">
						{#each reservation.bands as band}
							<span class="tag">{band}</span>
						{/each}
						{#each reservation.modes as mode}
							<span class="tag border-primary/25 bg-primary/10 text-primary">{mode}</span>
						{/each}
					</div>

					<div class="col-start-2 row-start-1 sm:col-auto sm:row-auto">
						<ReservationStatusPill status={getReservationStatus(reservation, now.time)} />
					</div>

					<Fa
						icon={faChevronRight}
						class="hidden text-xs text-base-content/30 transition group-hover:translate-x-0.5 group-hover:text-base-content/70 sm:block"
					/>
				</a>
			</li>
		{/each}
	</ul>

	{#if reservations.length > pageSize}
		<div
			class="flex items-center justify-between gap-4 border-t border-base-300 px-5 py-2.5 text-sm sm:px-6"
		>
			<span class="text-base-content/60">
				<span class="font-mono">{page * pageSize + 1}–{page * pageSize + visible.length}</span>
				od <span class="font-mono">{reservations.length}</span>
			</span>
			<div class="flex items-center gap-1">
				<button
					class="btn btn-square btn-ghost btn-sm"
					disabled={page === 0}
					onclick={() => (page -= 1)}
					aria-label="Prejšnja stran"
				>
					<Fa icon={faChevronLeft} class="text-xs" />
				</button>
				<span class="min-w-12 text-center font-mono text-xs text-base-content/60">
					{page + 1} / {pageCount}
				</span>
				<button
					class="btn btn-square btn-ghost btn-sm"
					disabled={page + 1 >= pageCount}
					onclick={() => (page += 1)}
					aria-label="Naslednja stran"
				>
					<Fa icon={faChevronRight} class="text-xs" />
				</button>
			</div>
		</div>
	{/if}
{/if}
