<script lang="ts">
	import { createTimeState } from '$lib/stores/time-state.svelte';

	const state = createTimeState();
	const time = $derived(state.time);

	function p2(n: number) {
		return n.toString().padStart(2, '0');
	}
</script>

<time
	datetime={time.toISOString()}
	title="Trenutni čas (UTC)"
	class="whitespace-nowrap font-mono text-sm"
>
	<span class="hidden text-neutral-content/60 lg:inline">
		{p2(time.getUTCDate())}. {p2(time.getUTCMonth() + 1)}. {time.getUTCFullYear()}
	</span>
	<span class="font-semibold" aria-hidden="true">
		{p2(time.getUTCHours())}:{p2(time.getUTCMinutes())}<span class="max-sm:hidden"
			>:{p2(time.getUTCSeconds())}</span
		>
	</span>
	<span class="text-neutral-content/60">UTC</span>
</time>
