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
	<legend class="field-label">{label}</legend>
	<div class="flex flex-wrap gap-1">
		{#each Array.from(available) as value (value)}
			<button
				type="button"
				class="chip"
				aria-pressed={selected.has(value)}
				onclick={() => toggle(value)}
			>
				{value}
			</button>
		{/each}

		{#if others.length > 0}
			<select
				class="select select-bordered select-sm font-mono"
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
