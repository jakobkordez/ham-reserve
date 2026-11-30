<script lang="ts">
	let { href, label }: { href: string; label: string } = $props();
</script>

<a {href} class="text-sm text-base-content/65 hover:text-base-content hover:underline">
	← {label}
</a>
