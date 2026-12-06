<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import Header from '$lib/components/Header.svelte';
  import SearchDialog from '$lib/components/SearchDialog.svelte';
  import siteConfig from '$lib/generated/site-config.json';
  import { base } from '$app/paths';

  let { children } = $props();
  let searchOpen = $state(false);
  let lang = $derived($page.params.lang ?? siteConfig.site.defaultLanguage);

  onMount(() => {
    document.documentElement.dataset.bookReady = 'true';
    return () => { delete document.documentElement.dataset.bookReady; };
  });

  function globalShortcut(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable || Boolean(target?.closest('.monaco-editor'));
    if (!typing && (event.key === '/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'))) {
      event.preventDefault();
      searchOpen = true;
    }
  }
</script>

<svelte:head>
  <meta name="description" content={(siteConfig.home as Record<string, { layoutDescription: string }>)[lang]?.layoutDescription ?? siteConfig.site.title} />
  {#if siteConfig.site.logo}
    <link rel="icon" href={`${base}/${siteConfig.site.logo}`} />
    <link rel="apple-touch-icon" href={`${base}/${siteConfig.site.logo}`} />
  {/if}
</svelte:head>

<svelte:window onkeydown={globalShortcut} />
<Header onSearch={() => (searchOpen = true)} />
<SearchDialog bind:open={searchOpen} />
{@render children()}
