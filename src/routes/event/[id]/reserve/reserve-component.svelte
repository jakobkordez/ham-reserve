<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { apiFunctions } from '$lib/api';
	import { Band, COMMON_BANDS } from '$lib/enums/band.enum';
	import { COMMON_MODES, Mode } from '$lib/enums/mode.enum';
	import type { Event } from '$lib/interfaces/event.interface';
	import { getAuthContext } from '$lib/stores/auth-state.svelte';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { dayInMs, getUTCString, getUTCTimeString, hourInMs } from '$lib/util/date.util';
	import { formatHours } from '$lib/util/status.util';
	import { faCircleExclamation, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
	import { clampDate } from '..';
	import ChipPicker from './chip-picker.svelte';
	import DateTimeInput from './date-time-input.svelte';

	const { event }: { event: Event } = $props();

	const auth = getAuthContext();
	const now = createTimeState(10_000);

	function floorHour(date: number) {
		return new Date(Math.floor(date / hourInMs) * hourInMs);
	}

	let availableBands = $state<Set<string>>(new Set(COMMON_BANDS));
	let availableModes = $state<Set<string>>(new Set(COMMON_MODES));

	let startDT = $state<Date>(clampDate(floorHour(Date.now()), event));
	let endDT = $state<Date>(clampDate(floorHour(Date.now() + hourInMs), event));
	let bands = $state<Set<string>>(new Set());
	let modes = $state<Set<string>>(new Set());
	let error = $state<string[]>();
	let modalOpen = $state(false);
	let submitting = $state(false);

	const outsideEvent = $derived(
		(event.fromDateTime && startDT.valueOf() < event.fromDateTime.valueOf()) ||
			(event.toDateTime && event.toDateTime.valueOf() < endDT.valueOf())
	);

	const issues = $derived.by(() => {
		const list: { level: 'error' | 'warning'; text: string }[] = [];
		const length = endDT.valueOf() - startDT.valueOf();
		if (length === 0) list.push({ level: 'error', text: 'Rezervacija mora trajati vsaj eno uro.' });
		if (length < 0) list.push({ level: 'error', text: 'Začetek mora biti pred koncem.' });
		if (outsideEvent) list.push({ level: 'error', text: 'Termin mora biti znotraj časa dogodka.' });
		if (length > dayInMs)
			list.push({
				level: 'warning',
				text: 'Rezervacija je daljša od enega dneva. Pusti prostor tudi drugim operaterjem.'
			});
		return list;
	});

	const allValid = $derived(
		!outsideEvent && startDT.valueOf() < endDT.valueOf() && bands.size > 0 && modes.size > 0
	);

	function setDuration(hours: number) {
		endDT = new Date(startDT.valueOf() + hours * hourInMs);
	}

	function messageOf(err: unknown): string[] {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const msg = (err as any)?.response?.data?.message;
		if (msg instanceof Array) return msg.map(String);
		return [msg ? String(msg) : 'Prišlo je do napake. Poskusi znova.'];
	}

	function checkOverlap() {
		error = undefined;
		apiFunctions
			.getReservationsForEvent(event._id, {
				start: startDT.toISOString(),
				end: endDT.toISOString()
			})
			.then((reservations) => {
				const bandS = new Set(Array.from(bands).map((band) => band.toString()));
				const modeS = new Set(Array.from(modes).map((mode) => mode.toString()));
				const overlaps = [];
				for (const reservation of reservations) {
					const bandOverlap = reservation.bands.filter((band) => bandS.has(band));
					const modeOverlap = reservation.modes.filter((mode) => modeS.has(mode));
					if (bandOverlap.length && modeOverlap.length)
						overlaps.push({
							start: reservation.startDateTime,
							end: reservation.endDateTime,
							bands: bandOverlap,
							modes: modeOverlap
						});
				}
				if (overlaps.length === 0) return (modalOpen = true);
				error = overlaps.map(
					(overlap) =>
						`Prekrivanje: ${getUTCString(overlap.start)} – ${getUTCTimeString(overlap.end)}, ${overlap.bands.join(', ')}, ${overlap.modes.join(', ')}`
				);
			})
			.catch((err) => {
				console.error(err);
				error = messageOf(err);
				modalOpen = false;
			});
	}

	async function submit() {
		error = undefined;
		const token = await auth.getAccessToken();
		if (!token) {
			error = ['Seja je potekla. Prijavi se znova.'];
			modalOpen = false;
			return;
		}
		submitting = true;
		apiFunctions
			.createReservation(token, event._id, {
				bands: Array.from(bands),
				modes: Array.from(modes),
				startDateTime: startDT.toISOString(),
				endDateTime: endDT.toISOString()
			})
			.then(() => {
				modalOpen = false;
				invalidateAll();
			})
			.catch((err) => {
				console.error(err);
				error = messageOf(err);
				modalOpen = false;
			})
			.finally(() => (submitting = false));
	}
</script>

<section class="panel">
	<div class="panel-header">
		<div>
			<h2 class="section-title">Nova rezervacija</h2>
			<p class="mt-0.5 text-sm text-base-content/60">
				Vsi časi so v UTC. Trenutno je
				<span class="font-mono">{getUTCTimeString(now.time)}</span> UTC.
			</p>
		</div>
	</div>

	<div class="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
		<div class="panel-body flex flex-col gap-6">
			<fieldset class="flex flex-col gap-3">
				<div class="grid gap-4 sm:grid-cols-2">
					<DateTimeInput label="Začetek" bind:value={startDT} />
					<DateTimeInput label="Konec" bind:value={endDT} />
				</div>
				<div class="flex flex-wrap items-center gap-1.5">
					<span class="mr-1 text-xs text-base-content/55">Trajanje:</span>
					{#each [1, 2, 3, 4, 6] as h}
						<button
							type="button"
							class="chip h-7 min-w-0 px-2.5 font-mono text-xs"
							aria-pressed={endDT.valueOf() - startDT.valueOf() === h * hourInMs}
							onclick={() => setDuration(h)}
						>
							{h} h
						</button>
					{/each}
				</div>
			</fieldset>

			<ChipPicker
				label="Frekvenčni pasovi"
				bind:selected={bands}
				bind:available={availableBands}
				all={Object.values(Band)}
				otherLabel="Drug pas …"
			/>

			<ChipPicker
				label="Načini dela"
				bind:selected={modes}
				bind:available={availableModes}
				all={Object.values(Mode)}
				otherLabel="Drug način …"
			/>
		</div>

		<aside
			class="flex flex-col gap-4 border-t border-base-300 bg-base-200/50 p-5 sm:p-6 lg:rounded-br-box lg:border-l lg:border-t-0"
		>
			<h3 class="eyebrow">Povzetek</h3>

			<dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-sm">
				<dt class="text-base-content/60">Začetek</dt>
				<dd class="text-right font-mono">{getUTCString(startDT)}</dd>
				<dt class="text-base-content/60">Konec</dt>
				<dd class="text-right font-mono">{getUTCString(endDT)}</dd>
				<dt class="text-base-content/60">Trajanje</dt>
				<dd class="text-right">
					{endDT > startDT ? formatHours(startDT, endDT) : '—'}
				</dd>
				<dt class="text-base-content/60">Pasovi</dt>
				<dd class="text-right font-mono">{bands.size ? Array.from(bands).join(', ') : '—'}</dd>
				<dt class="text-base-content/60">Načini</dt>
				<dd class="text-right font-mono">{modes.size ? Array.from(modes).join(', ') : '—'}</dd>
			</dl>

			{#if issues.length > 0 || error}
				<ul class="flex flex-col gap-2 text-sm">
					{#each issues as issue}
						<li
							class="flex gap-2 rounded-lg border px-3 py-2 {issue.level === 'error'
								? 'border-error/30 bg-error/10'
								: 'border-warning/50 bg-warning/10'}"
						>
							<Fa
								icon={issue.level === 'error' ? faCircleExclamation : faTriangleExclamation}
								class="mt-0.5 shrink-0 {issue.level === 'error' ? 'text-error' : 'text-warning'}"
							/>
							{issue.text}
						</li>
					{/each}
					{#each error ?? [] as e}
						<li class="flex gap-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2">
							<Fa icon={faCircleExclamation} class="mt-0.5 shrink-0 text-error" />
							{e}
						</li>
					{/each}
				</ul>
			{/if}

			<div class="mt-auto flex flex-col gap-2 pt-2">
				{#if bands.size === 0 || modes.size === 0}
					<p class="text-xs text-base-content/55">Izberi vsaj en pas in en način dela.</p>
				{/if}
				<button class="btn btn-primary w-full" onclick={checkOverlap} disabled={!allValid}>
					Rezerviraj
				</button>
			</div>
		</aside>
	</div>

	<div class="modal {modalOpen ? 'modal-open' : ''}" role="dialog" aria-modal="true">
		<div class="modal-box max-w-md">
			<h3 class="text-lg font-semibold">Potrdi rezervacijo</h3>
			<p class="mt-1 text-sm text-base-content/60">Preveri podatke, preden potrdiš.</p>

			<dl class="mt-5 divide-y divide-base-300 rounded-lg border border-base-300 text-sm">
				{#each [['Klicni znak', event.callsign], ['Začetek', getUTCString(startDT)], ['Konec', getUTCString(endDT)], ['Trajanje', formatHours(startDT, endDT)], ['Pasovi', Array.from(bands).join(', ')], ['Načini', Array.from(modes).join(', ')]] as [k, v]}
					<div class="flex justify-between gap-4 px-4 py-2.5">
						<dt class="text-base-content/60">{k}</dt>
						<dd class="text-right font-mono font-medium">{v}</dd>
					</div>
				{/each}
			</dl>

			<div class="modal-action">
				<button class="btn btn-ghost" onclick={() => (modalOpen = false)}>Prekliči</button>
				<button class="btn btn-primary" onclick={submit} disabled={submitting}>
					{#if submitting}
						<span class="loading loading-spinner loading-sm"></span>
					{/if}
					Potrdi rezervacijo
				</button>
			</div>
		</div>
		<button class="modal-backdrop" onclick={() => (modalOpen = false)} aria-label="Zapri"></button>
	</div>
</section>
