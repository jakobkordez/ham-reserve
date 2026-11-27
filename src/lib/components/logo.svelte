<script lang="ts">
	import { faTowerBroadcast } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';
</script>

<a href="/" class="flex shrink-0 items-center gap-2.5" aria-label="Ham Reserve – domov">
	<span
		class="grid size-8 place-items-center rounded-lg bg-white/[0.07] text-accent ring-1 ring-inset ring-white/10"
	>
		<Fa icon={faTowerBroadcast} class="text-[15px]" />
	</span>
	<span class="hidden text-[15px] font-semibold tracking-tight text-neutral-content sm:inline">
		Ham Reserve
	</span>
</a>
