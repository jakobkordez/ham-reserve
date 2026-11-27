<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import BackLink from '$lib/components/back-link.svelte';
	import Countdown from '$lib/components/countdown.svelte';
	import Loading from '$lib/components/loading.svelte';
	import ProgressBar from '$lib/components/progress-bar.svelte';
	import ReservationStatusPill from '$lib/components/reservation-status-pill.svelte';
	import { Role } from '$lib/enums/role.enum';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { dayInMs, getUTCDateString, getUTCTimeString } from '$lib/util/date.util';
	import { formatHours, formatIn, getReservationStatus } from '$lib/util/status.util';
	import { faClock, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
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

<div class="container py-8 sm:py-10">
	{#await promise}
		<Loading />
	{:then [reservation, event]}
		{@const started = reservation.startDateTime <= now.time}
		{@const ended = reservation.endDateTime <= now.time}

		<div class="flex flex-col gap-8">
			<header class="flex flex-col gap-6">
				<BackLink href="/event/{event._id}" label={event.callsign} />

				<div class="flex flex-wrap items-start justify-between gap-4">
					<div class="flex flex-col gap-3">
						<div>
							<ReservationStatusPill status={getReservationStatus(reservation, now.time)} />
						</div>
						<div>
							<p class="eyebrow">Rezervacija</p>
							<h1 class="font-callsign mt-1 break-all text-4xl sm:text-5xl">{event.callsign}</h1>
						</div>
					</div>

					{#if auth.user?.roles.includes(Role.Admin)}
						<div class="flex flex-wrap gap-2">
							<a href="/admin/events/{event._id}" class="btn btn-surface btn-sm">
								<Fa icon={faPen} class="text-xs" />
								Upravljanje dogodka
							</a>
							<button
								class="btn btn-outline btn-error btn-sm"
								onclick={() => {
									if (!confirm('Ali res želiš izbrisati to rezervacijo?')) return;
									auth.getAccessToken().then((token) => {
										if (!token) return;
										apiFunctions.deleteReservation(token, reservation._id).then(() => {
											window.location.href = `/event/${event._id}`;
										});
									});
								}}
							>
								<Fa icon={faTrash} class="text-xs" />
								Izbriši
							</button>
						</div>
					{/if}
				</div>
			</header>

			<section class="panel overflow-hidden">
				<dl class="grid gap-px bg-base-300 sm:grid-cols-2 lg:grid-cols-4">
					<div class="bg-base-100 px-5 py-4 sm:px-6">
						<dt class="eyebrow">Začetek</dt>
						<dd class="mt-1.5 font-mono text-lg">{getUTCDateString(reservation.startDateTime)}</dd>
						<dd class="font-mono text-sm text-base-content/60">
							{getUTCTimeString(reservation.startDateTime)} UTC
						</dd>
					</div>
					<div class="bg-base-100 px-5 py-4 sm:px-6">
						<dt class="eyebrow">Konec</dt>
						<dd class="mt-1.5 font-mono text-lg">{getUTCDateString(reservation.endDateTime)}</dd>
						<dd class="font-mono text-sm text-base-content/60">
							{getUTCTimeString(reservation.endDateTime)} UTC
						</dd>
					</div>
					<div class="bg-base-100 px-5 py-4 sm:px-6">
						<dt class="eyebrow">Trajanje</dt>
						<dd class="mt-1.5 text-lg">
							{formatHours(reservation.startDateTime, reservation.endDateTime)}
						</dd>
					</div>
					<div class="bg-base-100 px-5 py-4 sm:px-6">
						<dt class="eyebrow">Pasovi in načini</dt>
						<dd class="mt-2 flex flex-wrap gap-1">
							{#each reservation.bands as band}
								<span class="tag">{band}</span>
							{/each}
							{#each reservation.modes as mode}
								<span class="tag border-primary/25 bg-primary/10 text-primary">{mode}</span>
							{/each}
						</dd>
					</div>
				</dl>

				<div class="flex flex-col gap-2.5 border-t border-base-300 px-5 py-4 sm:px-6">
					<ProgressBar start={reservation.startDateTime} end={reservation.endDateTime} />
					<div class="flex items-center gap-2 text-sm text-base-content/70">
						<Fa icon={faClock} class="text-xs text-base-content/40" />
						{#if !started}
							{@const left = reservation.startDateTime.valueOf() - now.time.valueOf()}
							Do začetka:
							<span class="font-mono font-medium text-base-content">
								{#if left < dayInMs}
									<Countdown time={reservation.startDateTime} />
								{:else}
									{formatIn(left)}
								{/if}
							</span>
						{:else if !ended}
							Do konca:
							<span class="font-mono font-medium text-base-content">
								<Countdown time={reservation.endDateTime} />
							</span>
						{:else}
							Rezervacija je zaključena.
						{/if}
					</div>
				</div>
			</section>

			{#if started || reservation.logSummary}
				<section class="panel">
					<div class="panel-header">
						<div>
							<h2 class="section-title">Dnevnik zvez</h2>
							<p class="mt-0.5 text-sm text-base-content/60">
								Datoteka ADIF z zvezami, opravljenimi v času rezervacije.
							</p>
						</div>
						{#if reservation.logSummary}
							<DownloadButton {reservation} {event} />
						{/if}
					</div>

					<div class="panel-body flex flex-col gap-6">
						{#if reservation.logSummary}
							<LogSummary logSummary={reservation.logSummary} />
						{:else}
							<div
								class="flex items-start gap-3 rounded-lg border border-warning/50 bg-warning/10 px-4 py-3 text-sm"
							>
								<span class="mt-1.5 size-2 shrink-0 rounded-full bg-warning"></span>
								<div>
									<div class="font-medium">Dnevnik še ni oddan</div>
									<div class="text-base-content/70">
										{ended
											? 'Oddaj ga čim prej, da organizator dobi vse zveze.'
											: 'Oddaš ga lahko med rezervacijo ali po njej.'}
									</div>
								</div>
							</div>
						{/if}

						<UploadLog {reservation} />
					</div>
				</section>
			{:else}
				<div class="panel px-5 py-4 text-sm text-base-content/60 sm:px-6">
					Dnevnik zvez boš lahko oddal, ko se rezervacija začne.
				</div>
			{/if}
		</div>
	{:catch}
		<div class="flex flex-col items-center gap-4 py-20 text-center">
			{#if auth.user === null}
				<h1 class="text-2xl font-semibold tracking-tight">Za ogled rezervacije se prijavi</h1>
				<a href="/login?redirect=/reservation/{data.id}" class="btn btn-primary mt-2">Prijava</a>
			{:else}
				<div class="font-mono text-7xl font-medium tracking-tight text-base-content/25">404</div>
				<h1 class="text-2xl font-semibold tracking-tight">Rezervacija ni na voljo</h1>
				<p class="muted">Rezervacija ne obstaja ali pa do nje nimaš dostopa.</p>
				<a href="/" class="btn btn-primary mt-2">Na seznam dogodkov</a>
			{/if}
		</div>
	{/await}
</div>
