<script lang="ts">
	import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
	import { onMount } from 'svelte';
	import Fa from 'svelte-fa';

	let dark = $state(false);

	onMount(() => {
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const sync = () => {
			const theme = document.documentElement.getAttribute('data-theme');
			dark = theme ? theme === 'hamdark' : media.matches;
		};
		sync();
		media.addEventListener('change', sync);
		return () => media.removeEventListener('change', sync);
	});

	function toggle() {
		dark = !dark;
		const theme = dark ? 'hamdark' : 'hamlight';
		document.documentElement.setAttribute('data-theme', theme);
		try {
			localStorage.setItem('theme', theme);
		} catch {
			// Storage can be unavailable (private mode); the theme still applies for this visit.
		}
	}
</script>

<button
	class="grid size-8 place-items-center rounded-btn text-neutral-content/60 hover:bg-white/10 hover:text-neutral-content"
	onclick={toggle}
	aria-label={dark ? 'Preklopi na svetlo temo' : 'Preklopi na temno temo'}
	title={dark ? 'Svetla tema' : 'Temna tema'}
>
	<Fa icon={dark ? faSun : faMoon} class="text-sm" />
</button>
