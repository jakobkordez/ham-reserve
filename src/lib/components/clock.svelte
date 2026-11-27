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
	class="flex items-center gap-2.5 rounded-lg bg-black/30 px-2.5 py-1.5 ring-1 ring-inset ring-white/10 sm:px-3"
>
	<span class="hidden font-mono text-xs text-neutral-content/55 lg:inline">
		{p2(time.getUTCDate())}. {p2(time.getUTCMonth() + 1)}. {time.getUTCFullYear()}
	</span>
	<span
		class="font-mono text-base font-medium leading-none text-accent sm:text-lg"
		aria-hidden="true"
	>
		{p2(time.getUTCHours())}:{p2(time.getUTCMinutes())}<span class="text-accent/55"
			>:{p2(time.getUTCSeconds())}</span
		>
	</span>
	<span
		class="rounded bg-accent/15 px-1 py-px text-[10px] font-semibold leading-tight tracking-wider text-accent"
	>
		UTC
	</span>
</time>
