<script lang="ts">
	let {
		label,
		selected = $bindable(),
		available = $bindable(),
		all,
		otherLabel
	}: {
		label: string;
		selected: Set<string>;
		available: Set<string>;
		all: string[];
		otherLabel: string;
	} = $props();

	const others = $derived(all.filter((v) => !available.has(v)));

	function toggle(value: string) {
		const next = new Set(selected);
		if (next.has(value)) next.delete(value);
		else next.add(value);
		selected = next;
	}
</script>

<fieldset>
	<legend class="field-label w-full">
		{label}
		{#if selected.size > 0}
			<span class="text-xs font-normal text-base-content/55">izbrano: {selected.size}</span>
		{/if}
	</legend>
	<div class="flex flex-wrap gap-1.5">
		{#each Array.from(available) as value (value)}
			<button
				type="button"
				class="chip font-mono"
				aria-pressed={selected.has(value)}
				onclick={() => toggle(value)}
			>
				{value}
			</button>
		{/each}

		{#if others.length > 0}
			<select
				class="select select-bordered select-sm h-8 min-h-8 font-mono"
				value=""
				aria-label={otherLabel}
				onchange={(e) => {
					const value = e.currentTarget.value;
					if (!value) return;
					selected = new Set(selected).add(value);
					available = new Set(available).add(value);
					e.currentTarget.value = '';
				}}
			>
				<option value="">{otherLabel}</option>
				{#each others as value (value)}
					<option {value}>{value}</option>
				{/each}
			</select>
		{/if}
	</div>
</fieldset>
