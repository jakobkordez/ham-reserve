<script lang="ts">
	let { label, value = $bindable() }: { label: string; value: Date } = $props();

	const HOURS = Array.from({ length: 24 }, (_, i) => i);

	function toISODate(date: Date) {
		const v = date.toISOString().split('T')[0];
		if (v.startsWith('+')) return v.slice(1);
		return v;
	}
</script>

<div>
	<div class="field-label">
		{label}
		<span class="text-xs font-normal text-base-content/50">UTC</span>
	</div>
	<div class="join w-full">
		<input
			type="date"
			class="input join-item input-bordered min-w-0 flex-1 font-mono"
			aria-label="{label} – datum"
			value={toISODate(value)}
			onchange={(e) => {
				const date = e.currentTarget.valueAsDate;
				if (!date) return;
				// The date input yields UTC midnight; keep the selected hour.
				date.setUTCHours(value.getUTCHours());
				value = date;
			}}
		/>
		<select
			class="select join-item select-bordered font-mono"
			aria-label="{label} – ura"
			value={value.getUTCHours()}
			onchange={(e) => {
				const date = new Date(value);
				date.setUTCHours(Number(e.currentTarget.value));
				value = date;
			}}
		>
			{#each HOURS as h}
				<option value={h}>{h.toString().padStart(2, '0')}:00</option>
			{/each}
		</select>
	</div>
</div>
