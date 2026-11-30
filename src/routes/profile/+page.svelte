<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import ReservationsTable from '$lib/components/reservations-table.svelte';
	import ResetPasswordAlert from '$lib/components/reset-password-alert.svelte';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';

	const auth = getAuthContext();

	let eventNames = $state<Map<string, string>>(new Map());

	const promise = auth.getAccessToken().then((token) => {
		if (!token) throw Error('Unauthenticated');
		return Promise.all([
			apiFunctions.getMe(token),
			apiFunctions.getReservationsForSelf(token).then((res) => {
				return res.sort((a, b) => b.startDateTime.valueOf() - a.startDateTime.valueOf());
			})
		]);
	});

	// Look up the callsign of each event the user has reserved, so the list can show it.
	promise
		.then(([, reservations]) => {
			const ids = Array.from(new Set(reservations.map((r) => r.event)));
			return Promise.allSettled(ids.map((id) => apiFunctions.getEvent(id)));
		})
		.then((results) => {
			const names = new Map<string, string>();
			for (const r of results)
				if (r.status === 'fulfilled') names.set(r.value._id, r.value.callsign);
			eventNames = names;
		})
		.catch(() => {});
</script>

<svelte:head>
	<title>Profil · Ham Reserve</title>
</svelte:head>

<div class="container flex flex-col gap-6 py-8">
	{#await promise}
		<Loading />
	{:then [user, reservations]}
		<ResetPasswordAlert />

		<section class="card-box flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
			<div>
				<h1 class="font-callsign text-2xl">{user.username}</h1>
				<p class="mt-0.5">{user.name}</p>
				{#if user.email || user.phone}
					<p class="muted mt-2 text-sm">
						{[user.email, user.phone].filter(Boolean).join(' · ')}
					</p>
				{/if}
			</div>
			<a href="/profile/edit" class="btn btn-surface btn-sm">Uredi</a>
		</section>

		<section class="card-box overflow-hidden">
			<div class="card-title-row">
				<h2>Rezervacije</h2>
			</div>
			<ReservationsTable {reservations} {eventNames} pageSize={10} />
		</section>
	{:catch}
		<div class="py-16 text-center">
			<h1 class="text-2xl font-bold">Prijava je potrebna</h1>
			<a href="/login?redirect=/profile" class="btn btn-primary btn-sm mt-6">Prijava</a>
		</div>
	{/await}
</div>
