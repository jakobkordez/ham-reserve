<script lang="ts">
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { getUTCDateString, getUTCDMString, getUTCTimeString } from '$lib/util/date.util';
	import { getReservationStatus, slPlural } from '$lib/util/status.util';
	import ReservationStatus from './reservation-status.svelte';

	let {
		reservations,
		pageSize = 5,
		eventNames,
		selected = $bindable(),
		canSelect = () => true
	}: {
		reservations: Reservation[];
		pageSize?: number;
		/** Event id → callsign. When given, each row shows its event. */
		eventNames?: Map<string, string>;
		/** Ids of the selected rows. When given, rows get checkboxes instead of links. */
		selected?: Set<string>;
		canSelect?: (r: Reservation) => boolean;
	} = $props();

	let page = $state(0);

	const now = createTimeState(10_000);

	const pageCount = $derived(Math.max(1, Math.ceil(reservations.length / pageSize)));
	const visible = $derived(reservations.slice(page * pageSize, (page + 1) * pageSize));

	function timeRange(r: Reservation) {
		const t = getUTCTimeString;
		if (getUTCDateString(r.startDateTime) === getUTCDateString(r.endDateTime))
			return `${t(r.startDateTime)}–${t(r.endDateTime)}`;
		return `${t(r.startDateTime)} – ${getUTCDMString(r.endDateTime)} ${t(r.endDateTime)}`;
	}

	function toggle(id: string, on: boolean) {
		const next = new Set(selected);
		if (on) next.add(id);
		else next.delete(id);
		selected = next;
	}
</script>

{#snippet slotCount(r: Reservation)}
	{@const n = r.slots?.length ?? 0}
	{#if n > 1}
		<span class="whitespace-nowrap font-sans text-xs text-base-content/55">
			· {n}
			{slPlural(n, ['termin', 'termina', 'termini', 'terminov'])}
		</span>
	{/if}
{/snippet}

{#snippet checkbox(r: Reservation)}
	<input
		type="checkbox"
		class="checkbox checkbox-sm"
		checked={selected?.has(r._id)}
		disabled={!canSelect(r)}
		title={canSelect(r) ? undefined : 'Rezervacije z oddanim dnevnikom ni mogoče združiti.'}
		aria-label="Izberi rezervacijo {getUTCDateString(r.startDateTime)} {timeRange(r)}"
		onchange={(e) => toggle(r._id, e.currentTarget.checked)}
	/>
{/snippet}

{#snippet mobileRow(r: Reservation)}
	<div class="min-w-0 flex-1">
		{#if eventNames}
			<div class="font-callsign">{eventNames.get(r.event) ?? '…'}</div>
		{/if}
		<div class="font-mono text-sm">
			<span class="whitespace-nowrap">{getUTCDateString(r.startDateTime)}</span>
			<span class="whitespace-nowrap text-base-content/55">{timeRange(r)}</span>
			{@render slotCount(r)}
		</div>
		<div class="font-mono text-sm text-base-content/60">
			{r.bands.join(', ')} · {r.modes.join(', ')}
		</div>
	</div>
	<ReservationStatus status={getReservationStatus(r, now.time)} />
{/snippet}

{#if reservations.length === 0}
	<p class="muted px-5 pb-5 pt-3 sm:px-6">Ni rezervacij.</p>
{:else}
	<table class="data-table mt-3 max-sm:hidden">
		<thead>
			<tr>
				{#if selected}
					<th class="w-0"><span class="sr-only">Izberi</span></th>
				{/if}
				{#if eventNames}
					<th>Dogodek</th>
				{/if}
				<th>Termin (UTC)</th>
				<th>Pasovi</th>
				<th>Načini</th>
				<th>Stanje</th>
			</tr>
		</thead>
		<tbody>
			{#each visible as r (r._id)}
				<tr>
					{#if selected}
						<td class="w-0">{@render checkbox(r)}</td>
					{/if}
					{#if eventNames}
						<td class="font-callsign">{eventNames.get(r.event) ?? '…'}</td>
					{/if}
					<td class="whitespace-nowrap font-mono">
						<a href="/reservation/{r._id}" class="hover:underline">
							{getUTCDateString(r.startDateTime)}
							<span class="text-base-content/55">{timeRange(r)}</span>
						</a>
						{@render slotCount(r)}
					</td>
					<td class="font-mono">{r.bands.join(', ')}</td>
					<td class="font-mono">{r.modes.join(', ')}</td>
					<td><ReservationStatus status={getReservationStatus(r, now.time)} /></td>
				</tr>
			{/each}
		</tbody>
	</table>

	<ul class="mt-2 sm:hidden">
		{#each visible as r (r._id)}
			<li class="border-t border-base-200">
				{#if selected}
					<label class="flex items-start gap-3 px-5 py-3 {canSelect(r) ? '' : 'opacity-60'}">
						<span class="pt-0.5">{@render checkbox(r)}</span>
						{@render mobileRow(r)}
					</label>
				{:else}
					<a href="/reservation/{r._id}" class="flex items-start justify-between gap-3 px-5 py-3">
						{@render mobileRow(r)}
					</a>
				{/if}
			</li>
		{/each}
	</ul>

	{#if reservations.length > pageSize}
		<div
			class="flex items-center justify-between gap-4 border-t border-base-200 px-5 py-2.5 text-sm sm:px-6"
		>
			<span class="font-mono text-base-content/55">
				{page * pageSize + 1}–{page * pageSize + visible.length} / {reservations.length}
			</span>
			<div class="flex gap-1">
				<button class="btn btn-ghost btn-sm" disabled={page === 0} onclick={() => (page -= 1)}>
					Novejše
				</button>
				<button
					class="btn btn-ghost btn-sm"
					disabled={page + 1 >= pageCount}
					onclick={() => (page += 1)}
				>
					Starejše
				</button>
			</div>
		</div>
	{:else}
		<div class="h-2"></div>
	{/if}
{/if}
