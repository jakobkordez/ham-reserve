<script lang="ts">
	import type { ReservationStatus } from '$lib/util/status.util';
	import StatusPill, { type Tone } from './status-pill.svelte';

	let { status }: { status: ReservationStatus } = $props();

	const map: Record<ReservationStatus, [Tone, string]> = {
		upcoming: ['neutral', 'Prihaja'],
		live: ['info', 'V teku'],
		logged: ['success', 'Dnevnik oddan'],
		'missing-log': ['warning', 'Manjka dnevnik']
	};
</script>

<StatusPill tone={map[status][0]} pulse={status === 'live'}>{map[status][1]}</StatusPill>
