<script lang="ts">
	import type { LogSummary } from '$lib/interfaces/log-summary.interface';
	import { getUTCDMString, getUTCTimeString } from '$lib/util/date.util';
	import { faCircleCheck, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	const { logSummary }: { logSummary: LogSummary } = $props();

	const warnings = $derived(logSummary.warnings ?? []);
	const span = (d: Date) => `${getUTCDMString(d)} ${getUTCTimeString(d)}`;
</script>

<div class="flex flex-col gap-4">
	<div class="flex items-center gap-2 text-sm font-medium">
		<Fa icon={faCircleCheck} class="text-success" />
		Dnevnik je oddan
	</div>

	<dl
		class="grid gap-px overflow-hidden rounded-lg border border-base-300 bg-base-300 sm:grid-cols-2 lg:grid-cols-4"
	>
		<div class="bg-base-100 px-4 py-3">
			<dt class="eyebrow">Zveze</dt>
			<dd class="mt-1 font-mono text-3xl font-medium tracking-tight">{logSummary.qso_count}</dd>
		</div>
		<div class="bg-base-100 px-4 py-3">
			<dt class="eyebrow">Pasovi</dt>
			<dd class="mt-2 flex flex-wrap gap-1">
				{#each logSummary.bands as band}
					<span class="tag">{band.toLowerCase()}</span>
				{/each}
			</dd>
		</div>
		<div class="bg-base-100 px-4 py-3">
			<dt class="eyebrow">Načini</dt>
			<dd class="mt-2 flex flex-wrap gap-1">
				{#each logSummary.modes as mode}
					<span class="tag border-primary/25 bg-primary/10 text-primary">{mode}</span>
				{/each}
			</dd>
		</div>
		<div class="bg-base-100 px-4 py-3">
			<dt class="eyebrow">Prva → zadnja zveza</dt>
			<dd class="mt-2 font-mono text-sm">
				{span(logSummary.first_qso_time)}
				<span class="text-base-content/40">→</span>
				{span(logSummary.last_qso_time)}
			</dd>
		</div>
	</dl>

	{#if warnings.length > 0}
		<div class="rounded-lg border border-warning/50 bg-warning/10 px-4 py-3">
			<div class="flex items-center gap-2 text-sm font-medium">
				<Fa icon={faTriangleExclamation} class="text-warning" />
				Opozorila ({warnings.length})
			</div>
			<ul
				class="mt-2 max-h-60 list-disc space-y-1 overflow-y-auto pl-6 text-sm text-base-content/80"
			>
				{#each warnings as warning}
					<li>{warning}</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>
