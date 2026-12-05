<script lang="ts">
  import Landing from '$lib/components/Landing.svelte';
  import siteConfig from '$lib/generated/site-config.json';

  const language = siteConfig.site.defaultLanguage;
  const version = siteConfig.site.defaultVersion;
</script>

<svelte:head>
  <title>{siteConfig.site.title}</title>
  <meta name="description" content={(siteConfig.home as Record<string, { metaDescription: string }>)[language]?.metaDescription ?? siteConfig.site.title} />
</svelte:head>

<Landing {language} {version} />
