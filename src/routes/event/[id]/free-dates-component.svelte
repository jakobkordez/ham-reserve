<script lang="ts">
	import { apiFunctions } from '$lib/api';
	import { Band, COMMON_BANDS } from '$lib/enums/band.enum';
	import { COMMON_MODES, Mode } from '$lib/enums/mode.enum';
	import type { Event } from '$lib/interfaces/event.interface';
	import type { Reservation } from '$lib/interfaces/reservation.interface';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { dayInMs, getUTCDateString, hourInMs } from '$lib/util/date.util';
	import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
	import { untrack } from 'svelte';
	import Fa from 'svelte-fa';
	import { clampDate, mapReservations } from '.';

	const { event }: { event: Event } = $props();

	const WEEKDAYS = ['Nedelja', 'Ponedeljek', 'Torek', 'Sreda', 'Četrtek', 'Petek', 'Sobota'];
	const HOURS = Array.from({ length: 24 }, (_, i) => i);

	const toDay = (d: Date) => d.toISOString().slice(0, 10);

	const now = createTimeState(60_000);

	let reservations = $state<Reservation[]>();

	let date = $state(toDay(clampDate(new Date(), event)));
	let band = $state<Band>();
	let mode = $state<Mode>();
	let hovered = $state<{ band: number; hour: number }>();

	const minDay = $derived(toDay(event.fromDateTime ?? event.createdAt));
	const maxDay = $derived(event.toDateTime ? toDay(event.toDateTime) : undefined);

	const bands = $derived(band ? [band.toString()] : COMMON_BANDS.map((b) => b.toString()));
	const modes = $derived(mode ? [mode.toString()] : Object.values(Mode).map((m) => m.toString()));

	const dayStart = $derived(new Date(date).valueOf());
	const freeTable = $derived(mapReservations(reservations, bands, modes, new Date(date)));

	const nowOffset = $derived(now.time.valueOf() - dayStart);
	const isToday = $derived(nowOffset >= 0 && nowOffset < dayInMs);

	$effect(() => {
		reservations = undefined;
		apiFunctions
			.getReservationsForEvent(event._id, {
				start: date,
				end: new Date(new Date(date).valueOf() + dayInMs).toISOString()
			})
			.then((r) => (reservations = r))
			.catch(console.error);
	});

	// On narrow screens the timeline scrolls; bring the current hour into view when showing today.
	let scroller = $state<HTMLDivElement>();
	$effect(() => {
		if (!scroller || !date) return;
		untrack(() => {
			if (!isToday || !scroller || scroller.scrollWidth <= scroller.clientWidth) return;
			const x = (nowOffset / dayInMs) * scroller.scrollWidth;
			scroller.scrollLeft = Math.max(0, x - scroller.clientWidth / 2);
		});
	});

	function shiftDay(days: number) {
		const d = new Date(date);
		d.setUTCDate(d.getUTCDate() + days);
		date = toDay(clampDate(d, event));
	}

	type CellState = 'loading' | 'outside' | 'free' | 'partial' | 'taken';

	function cellState(taken: Set<string> | null, hour: number): CellState {
		const start = dayStart + hour * hourInMs;
		const end = start + hourInMs;
		if (event.fromDateTime && end <= event.fromDateTime.valueOf()) return 'outside';
		if (event.toDateTime && start >= event.toDateTime.valueOf()) return 'outside';
		if (taken == null) return 'loading';
		if (taken.size === 0) return 'free';
		if (mode || taken.size === Object.values(Mode).length) return 'taken';
		return 'partial';
	}

	const cellClass: Record<CellState, string> = {
		loading: 'animate-pulse bg-base-300/70',
		outside: 'cell-outside bg-base-200',
		free: 'bg-success/25',
		partial: 'bg-warning/85',
		taken: 'bg-error/80'
	};

	const p2 = (n: number) => n.toString().padStart(2, '0');

	const readout = $derived.by(() => {
		if (!hovered) return undefined;
		const row = freeTable[hovered.band];
		if (!row) return undefined;
		const taken = row[hovered.hour];
		const state = cellState(taken, hovered.hour);
		const label = {
			loading: 'Nalaganje …',
			outside: 'Izven časa dogodka',
			free: 'Prosto',
			partial: `Delno zasedeno: ${Array.from(taken ?? []).join(', ')}`,
			taken: `Zasedeno: ${Array.from(taken ?? []).join(', ')}`
		}[state];
		return {
			where: `${bands[hovered.band]} · ${p2(hovered.hour)}:00–${p2(hovered.hour + 1)}:00 UTC`,
			label,
			state
		};
	});

	const legend: [CellState, string][] = [
		['free', 'Prosto'],
		['partial', 'Delno zasedeno'],
		['taken', 'Zasedeno'],
		['outside', 'Izven dogodka']
	];
</script>

<section class="panel">
	<div class="panel-header">
		<div>
			<h2 class="section-title">Zasedenost</h2>
			<p class="mt-0.5 text-sm text-base-content/60">
				{WEEKDAYS[new Date(date).getUTCDay()]}, {getUTCDateString(new Date(date))}
				{#if isToday}
					<span class="text-primary">· danes</span>
				{/if}
			</p>
		</div>

		<div class="flex items-center gap-1.5">
			<button
				class="btn btn-square btn-sm"
				onclick={() => shiftDay(-1)}
				disabled={date <= minDay}
				aria-label="Prejšnji dan"
			>
				<Fa icon={faChevronLeft} class="text-xs" />
			</button>
			<input
				type="date"
				class="input input-sm input-bordered font-mono"
				bind:value={date}
				min={minDay}
				max={maxDay}
				aria-label="Datum"
			/>
			<button
				class="btn btn-square btn-sm"
				onclick={() => shiftDay(1)}
				disabled={maxDay !== undefined && date >= maxDay}
				aria-label="Naslednji dan"
			>
				<Fa icon={faChevronRight} class="text-xs" />
			</button>
			{#if !isToday}
				<button
					class="btn btn-ghost btn-sm"
					onclick={() => (date = toDay(clampDate(new Date(), event)))}
				>
					Danes
				</button>
			{/if}
		</div>
	</div>

	<div class="panel-body flex flex-col gap-5">
		<div class="grid items-center gap-x-4 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)]">
			<div class="text-sm font-medium" id="band-filter">Pas</div>
			<div class="flex flex-wrap gap-1.5" role="group" aria-labelledby="band-filter">
				<button class="chip" aria-pressed={!band} onclick={() => (band = undefined)}>
					Pogosti
				</button>
				{#each COMMON_BANDS as b}
					<button
						class="chip font-mono"
						aria-pressed={band === b}
						onclick={() => (band = band === b ? undefined : b)}
					>
						{b}
					</button>
				{/each}
				<select
					class="select select-bordered select-sm h-8 min-h-8 font-mono"
					value={band && !COMMON_BANDS.includes(band) ? band : ''}
					onchange={(e) => (band = (e.currentTarget.value as Band) || undefined)}
					aria-label="Drug frekvenčni pas"
				>
					<option value="">Drug …</option>
					{#each Object.values(Band).filter((b) => !COMMON_BANDS.includes(b)) as b}
						<option value={b}>{b}</option>
					{/each}
				</select>
			</div>

			<div class="text-sm font-medium" id="mode-filter">Način</div>
			<div class="flex flex-wrap gap-1.5" role="group" aria-labelledby="mode-filter">
				<button class="chip" aria-pressed={!mode} onclick={() => (mode = undefined)}>Vsi</button>
				{#each COMMON_MODES as m}
					<button
						class="chip font-mono"
						aria-pressed={mode === m}
						onclick={() => (mode = mode === m ? undefined : m)}
					>
						{m}
					</button>
				{/each}
				<select
					class="select select-bordered select-sm h-8 min-h-8 font-mono"
					value={mode && !COMMON_MODES.includes(mode) ? mode : ''}
					onchange={(e) => (mode = (e.currentTarget.value as Mode) || undefined)}
					aria-label="Drug način dela"
				>
					<option value="">Drug …</option>
					{#each Object.values(Mode).filter((m) => !COMMON_MODES.includes(m)) as m}
						<option value={m}>{m}</option>
					{/each}
				</select>
			</div>
		</div>

		<!-- Timeline: one row per band, one cell per UTC hour -->
		<div class="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6" bind:this={scroller}>
			<div
				class="flex min-w-[40rem]"
				onmouseleave={() => (hovered = undefined)}
				role="presentation"
			>
				<div class="sticky left-0 z-10 w-14 shrink-0 bg-base-100 pr-2">
					<div class="h-6"></div>
					{#each bands as b}
						<div class="mt-1 flex h-8 items-center font-mono text-sm font-medium">{b}</div>
					{/each}
				</div>

				<div class="relative flex-1">
					<div
						class="grid h-6 grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px] font-mono text-[11px] leading-6 text-base-content/45"
					>
						{#each HOURS as h}
							<div class="border-l border-base-300 pl-1 {h % 3 ? 'max-md:invisible' : ''}">
								{p2(h)}
							</div>
						{/each}
					</div>

					{#each bands as b, bi (b)}
						<div class="mt-1 grid h-8 grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]">
							{#each freeTable[bi] as taken, h}
								{@const state = cellState(taken, h)}
								{@const past = dayStart + (h + 1) * hourInMs <= now.time.valueOf()}
								<div
									class="rounded-[3px] transition-shadow {cellClass[state]} {past
										? 'opacity-45'
										: ''} {hovered?.band === bi && hovered.hour === h
										? 'ring-2 ring-base-content/70 ring-offset-1 ring-offset-base-100'
										: ''}"
									onmouseenter={() => (hovered = { band: bi, hour: h })}
									role="presentation"
								></div>
							{/each}
						</div>
					{/each}

					{#if isToday}
						<div
							class="pointer-events-none absolute bottom-0 top-5 w-0.5 -translate-x-1/2 rounded-full bg-primary"
							style="left: {(nowOffset / dayInMs) * 100}%"
							title="Trenutni čas"
						>
							<div
								class="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-primary"
							></div>
						</div>
					{/if}
				</div>
			</div>
		</div>

		<div
			class="flex flex-col gap-3 border-t border-base-300 pt-4 text-xs md:flex-row md:items-center md:justify-between"
		>
			<div class="min-h-4 font-mono" aria-live="polite">
				{#if readout}
					<span class="font-medium">{readout.where}</span>
					<span class="text-base-content/60">· {readout.label}</span>
				{:else}
					<span class="font-sans text-base-content/50">
						Premakni kazalec na celico za podrobnosti. Ure so v UTC.
					</span>
				{/if}
			</div>
			<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
				{#each legend as [state, label]}
					{#if state !== 'partial' || !mode}
						<span class="inline-flex items-center gap-1.5 text-base-content/70">
							<span class="size-3 rounded-[3px] {cellClass[state]}"></span>
							{label}
						</span>
					{/if}
				{/each}
			</div>
		</div>
	</div>
</section>
