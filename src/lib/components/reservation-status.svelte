<script lang="ts">
	import type { ReservationStatus } from '$lib/util/status.util';

	let { status }: { status: ReservationStatus } = $props();

	const map: Record<ReservationStatus, [string, string]> = {
		upcoming: ['Prihaja', 'bg-base-200 text-base-content/70'],
		live: ['V teku', 'bg-primary/20 text-base-content'],
		logged: ['Dnevnik oddan', 'bg-success/20 text-base-content'],
		'missing-log': ['Manjka dnevnik', 'bg-warning/40 text-base-content']
	};
</script>

<span class="tag {map[status][1]}">{map[status][0]}</span>
