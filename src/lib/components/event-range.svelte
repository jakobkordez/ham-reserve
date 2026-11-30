<script lang="ts">
	import type { Event } from '$lib/interfaces/event.interface';
	import { getUTCDateString, getUTCTimeString } from '$lib/util/date.util';
	import ProgressBar from './progress-bar.svelte';

	let { event, class: className = '' }: { event: Event; class?: string } = $props();

	const when = (d: Date) => `${getUTCDateString(d)} ${getUTCTimeString(d)}`;
</script>

{#if event.fromDateTime || event.toDateTime}
	<div class={className}>
		<div class="font-mono text-sm text-base-content/70">
			{event.fromDateTime ? when(event.fromDateTime) : '…'} – {event.toDateTime
				? when(event.toDateTime)
				: '…'} UTC
		</div>
		{#if event.fromDateTime && event.toDateTime}
			<ProgressBar start={event.fromDateTime} end={event.toDateTime} class="mt-2 max-w-sm" />
		{/if}
	</div>
{/if}
