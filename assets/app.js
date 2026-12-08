const fallback='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100"><rect width="100%" height="100%" fill="#ded8b7"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Georgia" font-size="42" fill="#605a7b">Añadir fotografía</text></svg>`);

const siteRoot=new URL('./',document.baseURI);
const mediaPath=(path)=>{if(!path)return fallback;const value=String(path).trim();if(/^data:|^https?:\/\//i.test(value))return value;const uploadMatch=value.match(/(?:^|\/)uploads\/(.+)$/i);if(uploadMatch)return new URL(`uploads/${uploadMatch[1]}`,siteRoot).href;return new URL(value.replace(/^\.\//,''),document.baseURI).href;};
const safeImage=(img)=>{if(!img)return;img.addEventListener('error',()=>{img.src=fallback},{once:true});};
document.querySelectorAll('img').forEach(safeImage);
const getPath=(obj,path)=>path.split('.').reduce((acc,key)=>acc?.[key],obj);
const esc=(value)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fontStacks={'Georgia':"Georgia, 'Times New Roman', serif",'Cormorant Garamond':"'Cormorant Garamond', Georgia, serif",'Playfair Display':"'Playfair Display', Georgia, serif",'Libre Baskerville':"'Libre Baskerville', Georgia, serif",'Arial':"Arial, Helvetica, sans-serif",'Inter':"Inter, Arial, sans-serif",'Montserrat':"Montserrat, Arial, sans-serif",'Lato':"Lato, Arial, sans-serif"};

const instagramSvg=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1"/></svg>`;
const mailSvg=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>`;
const renderFooter=(site)=>{
  const footer=document.querySelector('footer');if(!footer)return;
  const f=site.footer||{};
  const instagram=String(f.instagram_url||'').trim();
  const email=String(f.email_address||'').trim();
  const instagramLink=instagram?`<a class="footer-social" href="${esc(instagram)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${instagramSvg}</a>`:`<span class="footer-social is-disabled" aria-label="Instagram sin configurar">${instagramSvg}</span>`;
  const emailLink=email?`<a class="footer-social" href="mailto:${esc(email)}" aria-label="Correo electrónico">${mailSvg}</a>`:`<span class="footer-social is-disabled" aria-label="Correo sin configurar">${mailSvg}</span>`;
  const contactHref=email?`mailto:${esc(email)}`:'/contacto/';
  footer.innerHTML=`<div class="footer-grid">
    <div class="footer-quote"><span class="quote-mark">“</span><p>${esc(f.quote||'La luz no solo revela, también guarda memoria.')}</p></div>
    <div class="footer-project"><p class="footer-kicker">${esc(f.project_title||'¿TIENES UN PROYECTO?')}</p><p>${esc(f.project_text||'Hablemos sobre tu idea y cómo puedo ayudarte a contarla en imágenes.')}</p></div>
    <div class="footer-action"><a class="footer-button" href="${contactHref}"><span>${esc(f.button_text||'ESCRÍBEME')}</span><span aria-hidden="true">→</span></a></div>
    <div class="footer-contact"><div class="footer-socials">${instagramLink}<span class="footer-separator"></span>${emailLink}</div><p class="footer-copyright">${esc(f.copyright||'© Michelle Cepeda. Todos los derechos reservados.')}</p></div>
  </div>`;
};

fetch(new URL('content/site.json',siteRoot),{cache:'default'}).then(r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()}).then(site=>{
  if(site.fonts?.heading)document.documentElement.style.setProperty('--font-heading',fontStacks[site.fonts.heading]||fontStacks.Georgia);
  if(site.fonts?.body)document.documentElement.style.setProperty('--font-body',fontStacks[site.fonts.body]||fontStacks.Arial);
  document.querySelectorAll('[data-content]').forEach(el=>{const value=getPath(site,el.dataset.content);if(value===undefined||value===null)return;if(el.dataset.multiline==='true')el.innerHTML=String(value).split('\n').map(v=>v.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))).join('<br>');else el.textContent=value;});
  document.querySelectorAll('[data-placeholder]').forEach(el=>{const value=getPath(site,el.dataset.placeholder);if(value!==undefined&&value!==null)el.placeholder=value;});
  renderFooter(site);
}).catch(()=>{});

const homeHero=document.querySelector('#homeHero');const photographer=document.querySelector('#photographer');
if(homeHero||photographer){fetch(new URL('content/home.json',siteRoot),{cache:'default'}).then(r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()}).then(data=>{if(homeHero&&data.hero){homeHero.src=mediaPath(data.hero);homeHero.alt=data.hero_alt||'Fotografía principal';}if(photographer&&data.photographer){photographer.src=mediaPath(data.photographer);photographer.alt=data.photographer_alt||'Fotógrafa';}}).catch(()=>{});}

const coverPosition=(title)=>{const t=String(title||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(t.includes('eventos en vivo'))return'left center';if(t.includes('historias'))return'center center';if(t.includes('viajes'))return'center center';if(t.includes('retratos'))return'center top';return'center center';};
const rail=document.querySelector('#portfolioRail');
if(rail){
  fetch(new URL('content/portfolio.json',siteRoot),{cache:'default'})
    .then(r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()})
    .then(data=>{
      const lb=document.querySelector('#lightbox');
      const img=document.querySelector('#lbImage');
      const title=document.querySelector('#lbTitle');
      const caption=document.querySelector('#lbCaption');
      const page=document.querySelector('main.page');
      const intro=document.querySelector('.page-intro');
      let active=[];
      let idx=0;let zoomed=false;const counter=document.createElement('span');counter.style.cssText='position:absolute;top:16px;left:16px;color:white;z-index:10';lb.append(counter);img.style.cursor='zoom-in';img.onclick=()=>{zoomed=!zoomed;img.style.transform=zoomed?'scale(2)':'';img.style.cursor=zoomed?'zoom-out':'zoom-in'};let touchX=0;lb.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(!zoomed&&Math.abs(dx)>60&&active.length){idx=(idx+(dx<0?1:-1)+active.length)%active.length;show()}},{passive:true});
      let galleryView=null;

      const show=()=>{
        zoomed=false;img.style.transform='';img.style.cursor='zoom-in';counter.textContent=(idx+1)+' / '+active.length;const p=active[idx];
        img.decoding='async';
        img.src=mediaPath(p?.image);
        title.textContent=p?.title||'';
        if(caption)caption.textContent=p?.caption||'';
      };

      const openPhoto=(photos,startIndex=0)=>{
        active=photos||[];
        if(!active.length)return;
        idx=Math.max(0,Math.min(startIndex,active.length-1));
        show();
        lb.classList.add('open');
        lb.setAttribute('aria-hidden','false');
        document.body.classList.add('lightbox-open');
      };

      const closeLightbox=()=>{
        lb.classList.remove('open');
        lb.setAttribute('aria-hidden','true');
        document.body.classList.remove('lightbox-open');
      };

      const renderGroups=()=>{
        if(galleryView){
          galleryView.remove();
          galleryView=null;
        }
        page.classList.remove('portfolio-group-open');
        if(intro){
          intro.hidden=false;
          intro.removeAttribute('aria-hidden');
        }
        rail.hidden=false;
        rail.removeAttribute('aria-hidden');
        rail.innerHTML='';

        (data.groups||[]).filter(g=>g.visible!==false).forEach(g=>{
          const card=document.createElement('article');
          card.className='group-card';
          const frame=document.createElement('div');
          frame.className='group-frame';
          const cover=document.createElement('img');
          cover.className='group-cover';
          cover.decoding='async';
          cover.loading='eager';
          cover.fetchPriority='high';
          cover.src=mediaPath(g.cover);
          cover.alt=g.title||'';
          cover.style.objectPosition=coverPosition(g.title);
          safeImage(cover);
          frame.appendChild(cover);
          const heading=document.createElement('h3');
          heading.textContent=g.title||'';
          card.append(frame,heading);
          card.tabIndex=0;
          card.setAttribute('role','button');
          card.setAttribute('aria-label',`Abrir galería ${g.title||''}`);
          card.onclick=()=>openGroup(g);
          card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openGroup(g);}};
          rail.appendChild(card);
        });
      };

      function rowPlan(photos,count,width,gap){const n=photos.length,target=width/(count*1.45),dp=Array(n+1).fill(Infinity),next=Array(n);dp[n]=0;for(let i=n-1;i>=0;i--){let sum=0;for(let k=1;k<=Math.min(count+1,n-i);k++){sum+=photos[i+k-1].ratio;const h=(width-gap*(k-1))/sum;const cost=Math.pow(Math.log(h/target),2)+0.10*Math.pow(k-count,2)+(i+k===n&&k===1&&n>1?0.7:0)+dp[i+k];if(cost<dp[i]){dp[i]=cost;next[i]=k}}}return next}
      let galleryObserver;
      const openGroup=(g,parent=null)=>{galleryObserver?.disconnect();
        document.querySelectorAll('.portfolio-gallery-view').forEach(el=>el.remove());
        const blocks=g.blocks?.length?g.blocks:[{photos:g.photos||[],count:3}];const photos=blocks.flatMap(b=>b.photos||[]);

        if(galleryView){
          galleryView.remove();
          galleryView=null;
        }
        page.classList.add('portfolio-group-open');
        rail.hidden=true;
        rail.setAttribute('aria-hidden','true');
        if(intro){
          intro.hidden=true;
          intro.setAttribute('aria-hidden','true');
        }

        galleryView=document.createElement('section');
        galleryView.className='portfolio-gallery-view';

        const header=document.createElement('div');
        header.className='portfolio-gallery-header';

        const back=document.createElement('button');
        back.className='portfolio-back';
        back.type='button';
        back.innerHTML='<span aria-hidden="true">←</span> Volver al portafolio';
        back.onclick=()=>{
          if(parent)openGroup(parent);else renderGroups();
          window.scrollTo({top:0,behavior:'smooth'});
        };

        const headingWrap=document.createElement('div');
        headingWrap.className='portfolio-gallery-heading';
        const eyebrow=document.createElement('p');
        eyebrow.className='eyebrow pink';
        eyebrow.textContent='PORTAFOLIO';
        const h2=document.createElement('h2');
        h2.textContent=g.title||'Galería';
        headingWrap.append(eyebrow,h2);
        header.append(back,headingWrap);

        const grid=document.createElement('div');
        grid.className='portfolio-justified';
        const sessions=(g.sessions||[]).filter(s=>s.visible!==false);
        if(sessions.length){grid.className='session-grid';sessions.forEach(s=>{const b=document.createElement('button');b.className='session-card';const im=document.createElement('img');im.src=mediaPath(s.cover||s.blocks?.[0]?.photos?.[0]?.image||s.photos?.[0]?.image);im.alt=s.title||'';const label=document.createElement('span');label.textContent=s.title;b.append(im,label);b.onclick=()=>openGroup(s,g);grid.append(b);});}
        const photoGrid=document.createElement('div');photoGrid.className='portfolio-blocks';
        galleryView.append(header);if(sessions.length)galleryView.append(grid);galleryView.append(photoGrid);page.appendChild(galleryView);
        const gap=Math.max(0,Math.min(20,Number(g.gap??4))),sectionGap=Math.max(0,Math.min(80,Number(g.sectionGap??40)));
        const ratios=new Map();const layout=()=>{const width=photoGrid.clientWidth;if(width<30)return;photoGrid.replaceChildren();let offset=0;for(const block of blocks){const ps=block.photos||[];if(!ps.length)continue;const section=document.createElement('div');section.style.marginBottom=sectionGap+'px';const items=ps.map(p=>({ratio:ratios.get(p)||Number(p.ratio)||1.5}));const plan=rowPlan(items,Math.min(Math.max(1,Number(block.count)||3),width<600?2:6),width,gap);for(let i=0;i<ps.length;){const n=plan[i]||1,h=(width-gap*(n-1))/items.slice(i,i+n).reduce((a,p)=>a+p.ratio,0);const row=document.createElement('div');row.style.cssText='display:flex;gap:'+gap+'px;margin-bottom:'+gap+'px';for(let j=0;j<n;j++){const p=ps[i+j],index=offset+i+j,b=document.createElement('button'),im=document.createElement('img');b.type='button';b.className='portfolio-photo';b.style.cssText='flex:none;margin:0;padding:0;width:'+h*items[i+j].ratio+'px;height:'+h+'px';b.setAttribute('aria-label','Ampliar fotografía '+(index+1));im.src=mediaPath(p.image);im.alt=p.title||g.title;im.style.cssText='width:100%;height:100%;object-fit:contain;display:block';safeImage(im);b.append(im);b.onclick=()=>openPhoto(photos,index);row.append(b)}section.append(row);i+=n}photoGrid.append(section);offset+=ps.length}};
        layout();galleryObserver=new ResizeObserver(layout);galleryObserver.observe(photoGrid);for(const p of photos){if(Number(p.ratio)>0)continue;const im=new Image();im.onload=()=>{ratios.set(p,im.naturalWidth/im.naturalHeight);if(photoGrid.isConnected)layout()};im.src=mediaPath(p.image)}
        window.scrollTo({top:0,behavior:'smooth'});
      };

      renderGroups();
      safeImage(img);

      document.querySelector('.lb-close').onclick=closeLightbox;
      document.querySelector('.lb-prev').onclick=()=>{idx=(idx-1+active.length)%active.length;show();};
      document.querySelector('.lb-next').onclick=()=>{idx=(idx+1)%active.length;show();};
      lb.addEventListener('click',e=>{if(e.target===lb)closeLightbox();});
      document.addEventListener('keydown',e=>{
        if(!lb.classList.contains('open'))return;
        if(e.key==='Escape')closeLightbox();
        if(e.key==='ArrowLeft')document.querySelector('.lb-prev').click();
        if(e.key==='ArrowRight')document.querySelector('.lb-next').click();
      });
    })
    .catch(()=>rail.innerHTML='<p>El portafolio está listo para recibir tus fotografías desde el CMS.</p>');
}
