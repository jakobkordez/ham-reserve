<script lang="ts" module>
	export type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		tone = 'neutral',
		pulse = false,
		class: className = '',
		children
	}: { tone?: Tone; pulse?: boolean; class?: string; children: Snippet } = $props();

	const box: Record<Tone, string> = {
		success: 'border-success/35 bg-success/10',
		warning: 'border-warning/50 bg-warning/15',
		error: 'border-error/35 bg-error/10',
		info: 'border-primary/30 bg-primary/10',
		neutral: 'border-base-300 bg-base-200'
	};
	const dot: Record<Tone, string> = {
		success: 'bg-success',
		warning: 'bg-warning',
		error: 'bg-error',
		info: 'bg-primary',
		neutral: 'bg-base-content/35'
	};
</script>

<span
	class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium {box[
		tone
	]} {className}"
>
	<span class="relative flex size-1.5">
		{#if pulse}
			<span class="absolute inline-flex size-full animate-ping rounded-full opacity-75 {dot[tone]}"
			></span>
		{/if}
		<span class="relative inline-flex size-1.5 rounded-full {dot[tone]}"></span>
	</span>
	{@render children()}
</span>
