<script lang="ts">
	import { goto } from '$app/navigation';
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import MergeDialog from '$lib/components/merge-dialog.svelte';
	import ReservationsTable from '$lib/components/reservations-table.svelte';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	const { eventId }: { eventId: string } = $props();

	const auth = getAuthContext();

	let reservations = $state<Reservation[]>();
	let loadFailed = $state(false);

	auth
		.getAccessToken()
		.then((token) => (token ? apiFunctions.getReservationsForSelf(token, { event: eventId }) : []))
		.then((res) => {
			reservations = res.sort((a, b) => b.startDateTime.valueOf() - a.startDateTime.valueOf());
		})
		.catch(() => (loadFailed = true));

	// Merging: pick reservations without a log, confirm, then open the merged one
	const canMerge = (r: Reservation) => !r.logSummary;
	const mergeable = $derived((reservations ?? []).filter(canMerge));

	let selecting = $state(false);
	let selected = $state<Set<string>>(new Set());
	let dialogOpen = $state(false);

	const chosen = $derived(mergeable.filter((r) => selected.has(r._id)));

	function startSelecting() {
		selected = new Set();
		selecting = true;
	}
</script>

<section class="card-box overflow-hidden">
	<div class="card-title-row">
		<h2>Moje rezervacije</h2>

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
		{:else if mergeable.length > 1}
			<button class="btn btn-surface btn-sm" onclick={startSelecting}>Združi</button>
		{/if}
	</div>

	{#if selecting}
		<p class="muted px-5 pt-2 text-sm sm:px-6">
			Izberi rezervacije, ki jih želiš združiti v eno. Za združeno rezervacijo oddaš en sam dnevnik.
		</p>
	{/if}

	{#if reservations}
		{#if selecting}
			<ReservationsTable {reservations} bind:selected canSelect={canMerge} />
		{:else}
			<ReservationsTable {reservations} />
		{/if}
	{:else if loadFailed}
		<div class="px-5 pb-5 pt-3 text-error sm:px-6">Rezervacij ni bilo mogoče naložiti.</div>
	{:else}
		<Loading class="py-8" />
	{/if}

	<MergeDialog
		bind:open={dialogOpen}
		reservations={chosen}
		onmerged={(merged) => goto(`/reservation/${merged._id}`)}
	/>
</section>
