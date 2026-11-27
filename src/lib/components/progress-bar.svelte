<script lang="ts">
	import { createTimeState } from '$lib/stores/time-state.svelte';

	let { start, end, class: className = '' }: { start: Date; end: Date; class?: string } = $props();

	const time = createTimeState(10_000);

	const progress = $derived.by(() => {
		const v = (time.time.valueOf() - start.valueOf()) / (end.valueOf() - start.valueOf());
		return Math.max(0, Math.min(v * 100, 100));
	});
</script>

<div
	class="h-1.5 w-full overflow-hidden rounded-full bg-base-300 {className}"
	role="progressbar"
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={Math.round(progress)}
>
	<div
		class="h-full rounded-full transition-[width] duration-700 {progress >= 100
			? 'bg-base-content/30'
			: 'bg-primary'}"
		style="width: {progress}%"
	></div>
</div>
