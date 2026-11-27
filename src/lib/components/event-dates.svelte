<script lang="ts">
	import type { Event } from '$lib/interfaces/event.interface';
	import { createTimeState } from '$lib/stores/time-state.svelte';
	import { getUTCDateString, getUTCTimeString } from '$lib/util/date.util';
	import { formatIn, getEventStatus } from '$lib/util/status.util';
	import ProgressBar from './progress-bar.svelte';

	let {
		event,
		compact = false,
		class: className = ''
	}: { event: Event; compact?: boolean; class?: string } = $props();

	const now = createTimeState(30_000);
	const status = $derived(getEventStatus(event, now.time));

	const note = $derived.by(() => {
		const t = now.time.valueOf();
		if (status === 'upcoming') return `Začne se čez ${formatIn(event.fromDateTime!.valueOf() - t)}`;
		if (status === 'live' && event.toDateTime)
			return `Konča se čez ${formatIn(event.toDateTime.valueOf() - t)}`;
		if (status === 'ended') return 'Dogodek je zaključen';
		return undefined;
	});

	const percent = $derived.by(() => {
		if (status !== 'live' || !event.fromDateTime || !event.toDateTime) return undefined;
		const span = event.toDateTime.valueOf() - event.fromDateTime.valueOf();
		return Math.floor(((now.time.valueOf() - event.fromDateTime.valueOf()) / span) * 100);
	});
</script>

{#snippet endpoint(label: string, date: Date | undefined, right: boolean)}
	<div class={right ? 'text-right' : ''}>
		<div class="text-base-content/50 {compact ? '' : 'eyebrow'}">{label}</div>
		{#if date}
			<div class="mt-0.5 {compact ? '' : 'text-sm sm:text-base'}">
				{getUTCDateString(date)}
				<span class="text-base-content/55">{getUTCTimeString(date)}</span>
			</div>
		{:else}
			<div class="mt-0.5 text-base-content/50">—</div>
		{/if}
	</div>
{/snippet}

<div class="flex flex-col {compact ? 'gap-2.5' : 'gap-3'} {className}">
	{#if event.fromDateTime || event.toDateTime}
		<div class="flex justify-between gap-4 font-mono {compact ? 'text-xs' : ''}">
			{@render endpoint('Začetek', event.fromDateTime, false)}
			{@render endpoint('Konec', event.toDateTime, true)}
		</div>
	{:else}
		<div class="text-xs text-base-content/55">Brez časovne omejitve</div>
	{/if}

	{#if event.fromDateTime && event.toDateTime}
		<ProgressBar start={event.fromDateTime} end={event.toDateTime} />
	{/if}

	{#if note}
		<div class="flex justify-between gap-4 text-xs text-base-content/60">
			<span>{note}</span>
			{#if percent !== undefined}
				<span class="font-mono">{percent} %</span>
			{/if}
		</div>
	{/if}
</div>
