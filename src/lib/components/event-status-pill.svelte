<script lang="ts">
	import type { EventStatus } from '$lib/util/status.util';
	import StatusPill, { type Tone } from './status-pill.svelte';

	let { status }: { status: EventStatus } = $props();

	const map: Record<EventStatus, [Tone, string]> = {
		live: ['success', 'V teku'],
		upcoming: ['info', 'Kmalu'],
		ended: ['neutral', 'Zaključeno'],
		open: ['info', 'Odprto']
	};
</script>

<StatusPill tone={map[status][0]} pulse={status === 'live'}>{map[status][1]}</StatusPill>
