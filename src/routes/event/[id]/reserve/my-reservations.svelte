<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import ReservationsTable from '$lib/components/reservations-table.svelte';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	const { eventId }: { eventId: string } = $props();

	const auth = getAuthContext();

	const reservations = auth.getAccessToken().then((token) => {
		if (!token) return [];
		return apiFunctions
			.getReservationsForSelf(token, { event: eventId })
			.then((res) => res.sort((a, b) => b.startDateTime.valueOf() - a.startDateTime.valueOf()));
	});
</script>

{#await reservations}
	<Loading class="py-8" />
{:then reservations}
	<ReservationsTable {reservations} />
{:catch}
	<div class="px-5 py-8 text-sm text-error sm:px-6">Rezervacij ni bilo mogoče naložiti.</div>
{/await}
