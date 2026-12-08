import {getImage} from 'astro:assets';
const files=import.meta.glob('../../../uploads/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',{eager:true,import:'default'});
export async function mediaFor(groups){
 const names=new Set();function walk(g){if(g.cover)names.add(g.cover);for(const p of [...(g.photos||[]),...(g.blocks||[]).flatMap(b=>b.photos||[])])names.add(p.image);for(const s of g.sessions||[])walk(s)}groups.forEach(walk);
 const entries=await Promise.all([...names].filter(Boolean).map(async path=>{const im=files['../../../uploads/'+path.split('/').pop()];if(!im)return [path,null];const thumb=await getImage({src:im,width:Math.min(960,im.width),format:'webp',quality:80});const full=await getImage({src:im,width:Math.min(2400,im.width),format:'webp',quality:90});return [path,{thumb:thumb.src,full:full.src,width:full.attributes.width,height:full.attributes.height,ratio:im.width/im.height}]}));return Object.fromEntries(entries.filter(x=>x[1]));
}