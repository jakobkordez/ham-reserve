<script lang="ts">
	import type { LogSummary } from '$lib/interfaces/log-summary.interface';
	import { getUTCDMString, getUTCTimeString } from '$lib/util/date.util';

	const { logSummary }: { logSummary: LogSummary } = $props();

	const warnings = $derived(logSummary.warnings ?? []);
	const when = (d: Date) => `${getUTCDMString(d)} ${getUTCTimeString(d)}`;
</script>

<dl class="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
	<div>
		<dt class="muted text-sm">Zveze</dt>
		<dd class="mt-0.5 font-mono text-2xl font-bold">{logSummary.qso_count}</dd>
	</div>
	<div>
		<dt class="muted text-sm">Pasovi</dt>
		<dd class="mt-0.5 font-mono">{logSummary.bands.map((b) => b.toLowerCase()).join(', ')}</dd>
	</div>
	<div>
		<dt class="muted text-sm">Načini</dt>
		<dd class="mt-0.5 font-mono">{logSummary.modes.join(', ')}</dd>
	</div>
	<div>
		<dt class="muted text-sm">Prva – zadnja zveza</dt>
		<dd class="mt-0.5 font-mono">
			<span class="whitespace-nowrap">{when(logSummary.first_qso_time)} –</span>
			<span class="whitespace-nowrap">{when(logSummary.last_qso_time)}</span>
		</dd>
	</div>
</dl>

{#if warnings.length > 0}
	<ul class="max-h-60 list-disc overflow-y-auto rounded-box bg-warning/20 py-3 pl-9 pr-4 text-sm">
		{#each warnings as warning}
			<li>{warning}</li>
		{/each}
	</ul>
{/if}
