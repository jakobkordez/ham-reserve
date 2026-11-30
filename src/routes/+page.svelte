<script lang="ts">
	import CurrentEvents from '$lib/components/current-events.svelte';
	import ResetPasswordAlert from '$lib/components/reset-password-alert.svelte';
</script>

<div class="container flex flex-col gap-6 py-8">
	<ResetPasswordAlert />

	<h1 class="text-2xl font-bold">Dogodki</h1>

	<CurrentEvents />
</div>
