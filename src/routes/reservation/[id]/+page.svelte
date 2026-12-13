<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import BackLink from '$lib/components/back-link.svelte';
	import Countdown from '$lib/components/countdown.svelte';
	import Loading from '$lib/components/loading.svelte';
	import ProgressBar from '$lib/components/progress-bar.svelte';
	import ReservationStatus from '$lib/components/reservation-status.svelte';
	import { Role } from '$lib/enums/role.enum';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { dayInMs, getUTCRangeString, getUTCString } from '$lib/util/date.util';
	import { formatIn, getReservationStatus } from '$lib/util/status.util';
	import type { PageData } from './$types';
	import DownloadButton from './download-button.svelte';
	import LogSummary from './log-summary.svelte';
	import UploadLog from './upload-log.svelte';

	const { data }: { data: PageData } = $props();

	const auth = getAuthContext();

	const promise = auth.getAccessToken().then((token) => {
		if (!token) throw new Error('Unauthenticated');
		const res = apiFunctions.getReservation(token, data.id);
		return Promise.all([res, res.then((r) => apiFunctions.getEvent(r.event))]);
	});

	const now = createTimeState(1_000);

	let title = $state('Rezervacija · Ham Reserve');
	promise
		.then(([, event]) => (title = `Rezervacija ${event.callsign} · Ham Reserve`))
		.catch(() => {});
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<div class="container py-8">
	{#await promise}
		<Loading />
	{:then [reservation, event]}
		{@const started = reservation.startDateTime <= now.time}
		{@const ended = reservation.endDateTime <= now.time}

		{#if reservation.mergedInto}
			<div class="py-16 text-center">
				<h1 class="text-2xl font-bold">Rezervacija je bila združena</h1>
				<p class="muted mt-2">Njeni termini so zdaj del druge rezervacije.</p>
				<a href="/reservation/{reservation.mergedInto}" class="btn btn-primary btn-sm mt-6">
					Odpri združeno rezervacijo
				</a>
			</div>
		{:else}
			<div class="flex flex-col gap-6">
				<BackLink href="/event/{event._id}" label={event.callsign} />

				<header class="flex flex-wrap items-center justify-between gap-3">
					<div class="flex flex-wrap items-center gap-3">
						<h1 class="font-callsign break-all text-3xl sm:text-4xl">{event.callsign}</h1>
						<ReservationStatus status={getReservationStatus(reservation, now.time)} />
					</div>

					{#if auth.user?.roles.includes(Role.Admin)}
						<div class="flex gap-2">
							<a href="/admin/events/{event._id}" class="btn btn-surface btn-sm">Uredi dogodek</a>
							<button
								class="btn btn-ghost btn-sm text-error"
								onclick={() => {
									if (!confirm('Izbrišem to rezervacijo?')) return;
									auth.getAccessToken().then((token) => {
										if (!token) return;
										apiFunctions.deleteReservation(token, reservation._id).then(() => {
											window.location.href = `/event/${event._id}`;
										});
									});
								}}
							>
								Izbriši
							</button>
						</div>
					{/if}
				</header>

				<section class="card-box p-5 sm:p-6">
					<dl class="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
						<div>
							<dt class="muted text-sm">Začetek</dt>
							<dd class="mt-0.5 font-mono">{getUTCString(reservation.startDateTime)}</dd>
						</div>
						<div>
							<dt class="muted text-sm">Konec</dt>
							<dd class="mt-0.5 font-mono">{getUTCString(reservation.endDateTime)}</dd>
						</div>
						<div>
							<dt class="muted text-sm">Pasovi</dt>
							<dd class="mt-0.5 font-mono">{reservation.bands.join(', ')}</dd>
						</div>
						<div>
							<dt class="muted text-sm">Načini</dt>
							<dd class="mt-0.5 font-mono">{reservation.modes.join(', ')}</dd>
						</div>
					</dl>

					{#if reservation.slots?.length}
						<div class="mt-5">
							<h3 class="muted text-sm">Termini (združena rezervacija)</h3>
							<ul class="mt-1.5 flex flex-col gap-1 font-mono text-sm">
								{#each reservation.slots as slot}
									<li class="flex flex-wrap gap-x-4">
										<span>{getUTCRangeString(slot.startDateTime, slot.endDateTime)}</span>
										<span class="text-base-content/60">
											{slot.bands.join(', ')} · {slot.modes.join(', ')}
										</span>
									</li>
								{/each}
							</ul>
						</div>
					{/if}

					{#if !ended}
						<div class="mt-5 flex items-center gap-4">
							<ProgressBar
								start={reservation.startDateTime}
								end={reservation.endDateTime}
								class="max-w-sm"
							/>
							<span class="whitespace-nowrap font-mono text-sm">
								{#if !started}
									{@const left = reservation.startDateTime.valueOf() - now.time.valueOf()}
									<span class="font-sans text-base-content/60">čez</span>
									{#if left < dayInMs}
										<Countdown time={reservation.startDateTime} />
									{:else}
										{formatIn(left)}
									{/if}
								{:else}
									<span class="font-sans text-base-content/60">še</span>
									<Countdown time={reservation.endDateTime} />
								{/if}
							</span>
						</div>
					{/if}
				</section>

				{#if started || reservation.logSummary}
					<section class="card-box">
						<div class="card-title-row">
							<h2>Dnevnik</h2>
							{#if reservation.logSummary}
								<DownloadButton {reservation} {event} />
							{/if}
						</div>

						<div class="flex flex-col gap-5 p-5 sm:p-6">
							{#if reservation.logSummary}
								<LogSummary logSummary={reservation.logSummary} />
							{:else}
								<p class="self-start rounded-btn bg-warning/25 px-3 py-1.5">Dnevnik še ni oddan.</p>
							{/if}

							<UploadLog {reservation} />
						</div>
					</section>
				{/if}
			</div>
		{/if}
	{:catch}
		<div class="py-16 text-center">
			{#if auth.user === null}
				<h1 class="text-2xl font-bold">Prijava je potrebna</h1>
				<a href="/login?redirect=/reservation/{data.id}" class="btn btn-primary btn-sm mt-6">
					Prijava
				</a>
			{:else}
				<h1 class="text-2xl font-bold">Rezervacija ni na voljo</h1>
				<a href="/" class="btn btn-surface btn-sm mt-6">Na seznam dogodkov</a>
			{/if}
		</div>
	{/await}
</div>
