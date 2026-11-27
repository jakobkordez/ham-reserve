<script lang="ts">
	import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
	import Fa from 'svelte-fa';

	let { href, label }: { href: string; label: string } = $props();
</script>

<a
	{href}
	class="group inline-flex items-center gap-2 text-sm font-medium text-base-content/60 transition-colors hover:text-base-content"
>
	<Fa icon={faArrowLeft} class="text-xs transition-transform group-hover:-translate-x-0.5" />
	{label}
</a>
