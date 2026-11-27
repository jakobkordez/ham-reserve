<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import Loading from '$lib/components/loading.svelte';
	import ReservationsTable from '$lib/components/reservations-table.svelte';
	import ResetPasswordAlert from '$lib/components/reset-password-alert.svelte';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { getReservationStatus } from '$lib/util/status.util';
	import { faEnvelope, faPen, faPhone } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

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

	function initials(name: string, username: string) {
		const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
		if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
		return username.slice(0, 2).toUpperCase();
	}
</script>

<svelte:head>
	<title>Profil · Ham Reserve</title>
</svelte:head>

<div class="container flex flex-col gap-8 py-8 sm:py-10">
	{#await promise}
		<Loading />
	{:then [user, reservations]}
		{@const now = new Date()}
		{@const missing = reservations.filter(
			(r) => getReservationStatus(r, now) === 'missing-log'
		).length}
		{@const upcoming = reservations.filter((r) => r.startDateTime > now).length}

		<ResetPasswordAlert />

		<section class="panel flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
			<span
				class="grid size-16 shrink-0 place-items-center rounded-full bg-primary/10 text-xl font-semibold text-primary"
				aria-hidden="true"
			>
				{initials(user.name, user.username)}
			</span>
			<div class="min-w-0 flex-1">
				<h1 class="text-2xl font-semibold tracking-tight">{user.name}</h1>
				<div class="font-callsign mt-0.5 text-base text-base-content/70">{user.username}</div>
				<div class="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-base-content/70">
					<span class="inline-flex items-center gap-2">
						<Fa icon={faEnvelope} class="text-xs text-base-content/40" />
						{user.email || 'E-pošta ni vpisana'}
					</span>
					<span class="inline-flex items-center gap-2">
						<Fa icon={faPhone} class="text-xs text-base-content/40" />
						{user.phone || 'Telefon ni vpisan'}
					</span>
				</div>
			</div>
			<a href="/profile/edit" class="btn btn-surface btn-sm self-start sm:self-center">
				<Fa icon={faPen} class="text-xs" />
				Uredi profil
			</a>
		</section>

		<div class="grid gap-4 sm:grid-cols-3">
			<div class="panel px-5 py-4">
				<div class="eyebrow">Rezervacije</div>
				<div class="mt-1 font-mono text-3xl font-medium tracking-tight">{reservations.length}</div>
			</div>
			<div class="panel px-5 py-4">
				<div class="eyebrow">Prihajajoče</div>
				<div class="mt-1 font-mono text-3xl font-medium tracking-tight">{upcoming}</div>
			</div>
			<div class="panel px-5 py-4 {missing > 0 ? 'border-warning/60 bg-warning/5' : ''}">
				<div class="eyebrow">Manjkajoči dnevniki</div>
				<div class="mt-1 font-mono text-3xl font-medium tracking-tight">{missing}</div>
			</div>
		</div>

		<section class="panel overflow-hidden">
			<div class="panel-header">
				<h2 class="section-title">Moje rezervacije</h2>
			</div>
			<ReservationsTable {reservations} {eventNames} pageSize={8} />
		</section>
	{:catch}
		<div class="flex flex-col items-center gap-4 py-20 text-center">
			<h1 class="text-2xl font-semibold tracking-tight">Za ogled profila se prijavi</h1>
			<a href="/login?redirect=/profile" class="btn btn-primary mt-2">Prijava</a>
		</div>
	{/await}
</div>
