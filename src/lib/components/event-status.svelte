<script lang="ts">
	import type { EventStatus } from '$lib/util/status.util';

	let { status }: { status: EventStatus } = $props();

	const map: Record<EventStatus, [string, string]> = {
		live: ['V teku', 'bg-primary/20 text-base-content'],
		upcoming: ['Kmalu', 'bg-base-200 text-base-content/75'],
		ended: ['Zaključeno', 'bg-base-200 text-base-content/50'],
		open: ['Odprto', 'bg-base-200 text-base-content/75']
	};
</script>

<span class="tag {map[status][1]}">{map[status][0]}</span>
