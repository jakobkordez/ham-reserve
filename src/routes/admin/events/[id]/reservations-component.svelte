<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import MergeDialog from '$lib/components/merge-dialog.svelte';
	import ReservationStatus from '$lib/components/reservation-status.svelte';
	import type { Event } from '$lib/interfaces/event.interface';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import type { User } from '$lib/interfaces/user.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { getUTCDateString, getUTCDMString, getUTCTimeString } from '$lib/util/date.util';
	import { getReservationStatus, slPlural } from '$lib/util/status.util';

	const { event }: { event: Event } = $props();

	const auth = getAuthContext();

	let reservations = $state<Reservation[]>();
	let users = $state<Map<string, User>>();

	function load() {
		return apiFunctions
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
	}

	$effect(() => {
		load();
	});

	function timeRange(r: Reservation) {
		const t = getUTCTimeString;
		if (getUTCDateString(r.startDateTime) === getUTCDateString(r.endDateTime))
			return `${t(r.startDateTime)}–${t(r.endDateTime)}`;
		return `${t(r.startDateTime)} – ${getUTCDMString(r.endDateTime)} ${t(r.endDateTime)}`;
	}

	const now = new Date();

	// Merging one operator's reservations for them, so they can upload a single log
	const canMerge = (r: Reservation) => !r.logSummary;

	let selecting = $state(false);
	let selected = $state<Set<string>>(new Set());
	let dialogOpen = $state(false);

	const chosen = $derived((reservations ?? []).filter((r) => selected.has(r._id)));
	const chosenUser = $derived(chosen[0]?.user);

	/** Whether some operator has at least two reservations that can be merged. */
	const anyMergeable = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const r of reservations ?? [])
			if (canMerge(r)) counts.set(r.user, (counts.get(r.user) ?? 0) + 1);
		return Array.from(counts.values()).some((n) => n > 1);
	});

	function blockedReason(r: Reservation) {
		if (!canMerge(r)) return 'Rezervacije z oddanim dnevnikom ni mogoče združiti.';
		if (chosenUser && r.user !== chosenUser)
			return 'Združiš lahko le rezervacije istega operaterja.';
	}

	function toggle(id: string, on: boolean) {
		const next = new Set(selected);
		if (on) next.add(id);
		else next.delete(id);
		selected = next;
	}

	function startSelecting() {
		selected = new Set();
		selecting = true;
	}

	async function afterMerge() {
		await load();
		selected = new Set();
		selecting = false;
	}
</script>

<section class="card-box overflow-hidden">
	<div class="card-title-row">
		<h2>Rezervacije</h2>

		{#if selecting}
			<div class="flex gap-1">
				<button class="btn btn-ghost btn-sm" onclick={() => (selecting = false)}>Prekliči</button>
				<button
					class="btn btn-primary btn-sm"
					disabled={chosen.length < 2}
					onclick={() => (dialogOpen = true)}
				>
					Združi izbrane{chosen.length ? ` (${chosen.length})` : ''}
				</button>
			</div>
		{:else if anyMergeable}
			<button class="btn btn-surface btn-sm" onclick={startSelecting}>Združi</button>
		{/if}
	</div>

	{#if selecting}
		<p class="muted px-5 pt-2 text-sm sm:px-6">
			Izberi rezervacije enega operaterja, ki jih želiš združiti v eno. Operater bo nato zanje oddal
			en sam dnevnik.
		</p>
	{/if}

	{#if !reservations}
		<Loading class="py-8" />
	{:else if reservations.length === 0}
		<p class="muted px-5 pb-5 pt-3 sm:px-6">Ni rezervacij.</p>
	{:else}
		<div class="overflow-x-auto">
			<table class="data-table mt-3">
				<thead>
					<tr>
						{#if selecting}
							<th class="w-0"><span class="sr-only">Izberi</span></th>
						{/if}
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
						{@const blocked = selecting ? blockedReason(reservation) : undefined}
						<tr class={blocked ? 'opacity-50' : ''}>
							{#if selecting}
								<td class="w-0">
									<input
										type="checkbox"
										class="checkbox checkbox-sm"
										checked={selected.has(reservation._id)}
										disabled={!!blocked}
										title={blocked}
										aria-label="Izberi rezervacijo {user?.username ?? ''} {getUTCDateString(
											reservation.startDateTime
										)} {timeRange(reservation)}"
										onchange={(e) => toggle(reservation._id, e.currentTarget.checked)}
									/>
								</td>
							{/if}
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
								{#if (reservation.slots?.length ?? 0) > 1}
									{@const n = reservation.slots?.length ?? 0}
									<span class="font-sans text-xs text-base-content/55">
										· {n}
										{slPlural(n, ['termin', 'termina', 'termini', 'terminov'])}
									</span>
								{/if}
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

	<MergeDialog
		bind:open={dialogOpen}
		reservations={chosen}
		operator={chosenUser ? (users?.get(chosenUser)?.username ?? '…') : undefined}
		onmerged={afterMerge}
	/>
</section>
