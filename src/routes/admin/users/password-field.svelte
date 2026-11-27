<script lang="ts">
	import { faShuffle } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	let { value = $bindable(''), id = 'password' }: { value: string; id?: string } = $props();

	function generateRandom(length: number) {
		const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		let result = '';
		const charactersLength = characters.length;
		for (let i = 0; i < length; i++)
			result += characters.charAt(Math.floor(Math.random() * charactersLength));
		return result;
	}
</script>

<div class="join w-full">
	<input
		type="text"
		{id}
		class="input join-item input-bordered min-w-0 flex-1 font-mono"
		autocomplete="off"
		spellcheck="false"
		bind:value
	/>
	<button type="button" class="btn join-item" onclick={() => (value = generateRandom(8))}>
		<Fa icon={faShuffle} class="text-xs" />
		Naključno
	</button>
</div>
