<script>
  import { rows } from '../lib/rows.js';
  import PhotoSwipe from 'photoswipe';
  import { onMount, onDestroy } from 'svelte';
  import 'photoswipe/style.css';

  export let media = {};
  export let groups = [];
  export let intro = {};

  const slug = title => String(title || '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const available = groups.filter(g => g.visible !== false);
  const defaultGroup = available.find(g => slug(g.title) === 'eventos-en-vivo') || available[0] || null;
  let group = defaultGroup;
  let ratios = {};
  let width = 900;
  let viewer = null;

  const raw = 'https://raw.githubusercontent.com/michellecr/portafolio/main/uploads/';
  const original = p => p?.startsWith('http') ? p : p ? raw + encodeURIComponent(p.split('/').pop()) : '';
  const src = p => media[p]?.thumb || original(p);
  const blocksOf = item => item?.blocks?.length
    ? item.blocks.filter(b => b.photos?.length)
    : item?.photos?.length ? [{ photos: item.photos, count: 3 }] : [];

  $: sections = group ? [
    { owner: group, title: '', blocks: blocksOf(group) },
    ...(group.sessions || []).filter(s => s.visible !== false)
      .map(s => ({ owner: s, title: s.title, blocks: blocksOf(s) }))
  ].filter(s => s.blocks.length) : [];
  $: photos = sections.flatMap(s => s.blocks.flatMap(b => b.photos || []));
  $: measuredRatios = { ...Object.fromEntries(Object.entries(media).map(([k,v]) => [k,v.ratio])), ...ratios };

  function syncCategory() {
    const name = window.location.hash.slice(1);
    group = available.find(g => slug(g.title) === name) || defaultGroup;
  }

  onMount(() => {
    syncCategory();
    window.addEventListener('hashchange', syncCategory);
    return () => window.removeEventListener('hashchange', syncCategory);
  });
  onDestroy(() => { viewer?.destroy(); viewer = null; });

  function rememberRatio(event, p) {
    const img = event.currentTarget;
    if (!p.ratio && !ratios[p.image] && img.naturalWidth && img.naturalHeight) {
      ratios = { ...ratios, [p.image]: img.naturalWidth / img.naturalHeight };
    }
  }

  function open(p) {
    if (viewer) return;
    const list = [...photos];
    const index = list.indexOf(p);
    if (index < 0) return;
    const items = list.map(x => {
      const ratio = x.ratio || measuredRatios[x.image] || 1.5;
      const im = Array.from(document.querySelectorAll('.portfolio-photo img')).find(el => el.src === src(x.image));
      return {
        src: media[x.image]?.full || src(x.image),
        width: media[x.image]?.width || im?.naturalWidth || Math.round(1200 * ratio),
        height: media[x.image]?.height || im?.naturalHeight || 1200,
        alt: x.caption || x.title || group?.title || ''
      };
    });
    const pswp = new PhotoSwipe({ dataSource: items, index, returnFocus: true });
    viewer = pswp;
    pswp.on('uiRegister', () => {
      pswp.ui.registerElement({
        name: 'caption', order: 9, isButton: false, appendTo: 'root',
        onInit: (el, instance) => {
          el.style.cssText = 'position:absolute;bottom:12px;color:white;text-align:center;width:100%;pointer-events:none';
          const update = () => el.textContent = list[instance.currIndex]?.caption || list[instance.currIndex]?.title || '';
          instance.on('change', update);
          update();
        }
      });
    });
    pswp.on('destroy', () => { if (viewer === pswp) viewer = null; });
    pswp.init();
  }
</script>

<div class="portfolio-intro">
  {#if intro.eyebrow}<p class="eyebrow pink">{intro.eyebrow}</p>{/if}
  <h1>{intro.title || 'Portafolio'}</h1>
</div>

{#if available.length}
  <nav class="category-nav" aria-label="Categorías del portafolio">
    {#each available as g}
      <a href={'#' + slug(g.title)}
        class:current={group === g}
        aria-current={group === g ? 'location' : undefined}
        aria-controls="portfolio-gallery"
        onclick={() => group = g}>{g.title}</a>
    {/each}
  </nav>

  <section id="portfolio-gallery" aria-label={group?.title || 'Galería'} class="continuous-gallery" bind:clientWidth={width}>
    {#key group}
      {#each sections as section, si}
        {#if section.title}<h2 class="session-title">{section.title}</h2>{/if}
        {#each section.blocks as block, bi}
          <div class="photo-block" style:margin-bottom={(section.owner.sectionGap ?? 12) + 'px'}>
            {#each rows(block.photos, Math.min(block.count || 3, (width || 900) < 600 ? 2 : 6), Math.max(1, width || 900), section.owner.gap ?? 4, measuredRatios) as row, ri}
              <div class="photo-row" style:gap={(section.owner.gap ?? 4) + 'px'} style:margin-top={ri ? (section.owner.rowGap ?? 4) + 'px' : '0px'}>
                {#each row as item}
                  <button class="portfolio-photo gallery-photo"
                    style={'--ratio:' + (item.p.ratio || measuredRatios[item.p.image] || 1.5)}
                    aria-label={'Ampliar fotografía: ' + (item.p.title || item.p.caption || group.title)}
                    onclick={() => open(item.p)}>
                    <img src={src(item.p.image)}
                      loading={si === 0 && bi === 0 && ri === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      alt={item.p.title || item.p.caption || group.title}
                      onload={e => rememberRatio(e, item.p)} />
                  </button>
                {/each}
              </div>
            {/each}
          </div>
        {/each}
      {/each}
      {#if !photos.length}<p class="empty-gallery">Aún no hay fotografías en esta categoría.</p>{/if}
    {/key}
  </section>
{:else}
  <p class="empty-gallery">El portafolio estará disponible próximamente.</p>
{/if}

<style>
  .portfolio-intro{padding:0 0 22px;text-align:left}
  .portfolio-intro .eyebrow{margin:0 0 12px}
  .portfolio-intro h1{font-size:clamp(34px,4.2vw,58px);line-height:1.08;margin:0}
  .category-nav{display:flex;flex-wrap:wrap;align-items:center;gap:0 30px;border-bottom:1px solid #605a7b30;margin-bottom:20px}
  .category-nav a{position:relative;display:block;padding:12px 0 14px;text-decoration:none;font:500 15px/1.35 var(--font-body);color:#605a7b;white-space:nowrap}
  .category-nav a::after{position:absolute;content:'';height:3px;bottom:-1px;left:0;right:0;background:transparent}
  .category-nav a.current{color:#292929;font-weight:700}
  .category-nav a.current::after{background:var(--purple)}
  .category-nav a:hover{color:#292929}
  .category-nav a:focus-visible{outline:2px solid var(--purple);outline-offset:3px}
  .continuous-gallery{width:100%;min-width:0}
  .photo-block:last-child{margin-bottom:0!important}
  .photo-row{display:flex;align-items:stretch;width:100%;min-width:0}
  button.gallery-photo{display:block;flex:var(--ratio) 1 0;position:relative;aspect-ratio:var(--ratio);width:0;min-width:0;border:0;padding:0;margin:0;overflow:hidden;background:transparent}
  .gallery-photo img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain}
  .gallery-photo:focus-visible{outline:3px solid var(--purple);outline-offset:2px;z-index:1}
  .session-title{margin:26px 0 14px}
  .empty-gallery{padding:28px 0;color:#605a7b}
  @media(max-width:760px){
    .portfolio-intro{padding-bottom:14px}
    .category-nav{gap:0 20px;margin-bottom:14px}
    .category-nav a{font-size:14px;padding:9px 0 11px}
  }
  @media(max-width:430px){
    .category-nav{gap:0 16px}
    .category-nav a{font-size:13px}
  }
</style>
