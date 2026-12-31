const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let catalog={products:[],categories:[],campaigns:[]}, favorites=JSON.parse(localStorage.getItem('uysal_favs')||'[]'), previous='home';
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',2200)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function image(url,cls='thumb'){return url&&/^https?:\/\//.test(url)?`<img class="${cls}" src="${esc(url)}" loading="lazy" alt="">`:`<div class="${cls}"></div>`}
function name(x){return x.name||x.title||'Ürün'}
function go(id){if(id==='detail')previous=$$('.page.active')[0]?.id||'home';$$('.page').forEach(p=>p.classList.toggle('active',p.id===id));$$('.tab').forEach(t=>t.classList.toggle('selected',t.dataset.go===id));window.scrollTo(0,0)}
function productCard(p){const id=String(p.id);return `<article class="product" data-product="${esc(id)}">${image(p.image_url||p.cover_image)}<div class="product-info"><h3>${esc(name(p))}</h3><p>${esc([p.brand,p.model].filter(Boolean).join(' · '))}</p></div><button class="heart" data-fav="${esc(id)}">${favorites.includes(id)?'♥':'♡'}</button></article>`}
function categoryIcon(c){const n=name(c).toLocaleLowerCase('tr');if(n.includes('beyaz'))return '▣';if(n.includes('mobilya'))return '⌂';if(n.includes('züccaciye')||n.includes('zuccaciye'))return '♧';if(n.includes('tekstil'))return '▤';if(n.includes('küçük')||n.includes('elektronik'))return '✧';if(n.includes('yatak')||n.includes('baza'))return '▱';return '✦'}
function categoryCard(c){
 const n=name(c).toLocaleLowerCase('tr-TR');
 let src='';
 if(n.includes('beyaz'))src='./assets/categories/white-goods.jpg';
 else if(n.includes('mobilya'))src='./assets/categories/furniture.jpg';
 else if(n.includes('züccaciye')||n.includes('zuccaciye'))src='./assets/categories/tableware.jpg';
 else if(n.includes('tekstil'))src='./assets/categories/textile.jpg';
 else if(n.includes('küçük'))src='./assets/categories/small-appliances.jpg';
 else if(n.includes('teknoloji'))src='./assets/categories/technology.jpg';
 else if(n.includes('baza')||n.includes('yatak'))src='./assets/categories/baza-yatak.jpg.png';
 return `<button class="cat" data-category="${esc(c.id)}"><span class="cat-visual">${src?`<img src="${src}" alt="${esc(name(c))}" style="width:100%;height:100%;object-fit:cover">`:categoryIcon(c)}</span><strong>${esc(name(c))} ↗</strong></button>`;
}
function campaignCard(c){return `<article class="campaign"><h3>${esc(name(c))}</h3><p>${esc(c.description||'Kampanya detayları için mağazalarımızla iletişime geçin.')}</p></article>`}
function empty(t){return `<div class="empty">${t}</div>`}
function render(){
 $('#homeCats').innerHTML=catalog.categories.length?catalog.categories.slice(0,10).map(categoryCard).join(''):empty('Kategoriler yakında burada olacak.');
 $('#allCats').innerHTML=catalog.categories.length?catalog.categories.map(categoryCard).join(''):empty('Kategoriler yönetim panelinden eklendiğinde burada görüntülenecek.');
 $('#allCampaigns').innerHTML=catalog.campaigns.length?catalog.campaigns.map(campaignCard).join(''):empty('Yayınlanan kampanyalar burada görüntülenecek.');
 $('#homeProducts').innerHTML=catalog.products.length?catalog.products.slice(0,5).map(productCard).join(''):empty('Ürün kataloğumuz hazırlanıyor. Ürünler eklendiğinde burada görebilirsiniz.');
 $('#allProducts').innerHTML=catalog.products.length?catalog.products.map(productCard).join(''):'';
 $('#favProducts').innerHTML=catalog.products.filter(p=>favorites.includes(String(p.id))).map(productCard).join('')||empty('Henüz favori ürün eklemediniz.');
}
async function load(){
 try{
 const c=window.UYSAL_CONFIG;
 const r=await fetch(c.supabaseUrl+'/rest/v1/rpc/get_uysal_public_catalog',{method:'POST',headers:{'Content-Type':'application/json','apikey':c.supabaseKey,'Authorization':'Bearer '+c.supabaseKey},body:'{}'});
 if(!r.ok)throw new Error('Katalog servisi yanıt vermedi ('+r.status+').');
 const d=await r.json();catalog={products:d.products||[],categories:d.categories||[],campaigns:d.campaigns||[]};render();
 }catch(e){render();toast('Katalog bağlantısı kurulamadı. '+e.message)}
}
function showDetail(id){
 const p=catalog.products.find(x=>String(x.id)===String(id));if(!p)return;
 previous=$$('.page.active')[0]?.id||'home';go('detail');
 $('#detailContent').innerHTML=`${image(p.image_url||p.cover_image,'detail-image')}<h1>${esc(name(p))}</h1><p class="muted">${esc([p.brand,p.model].filter(Boolean).join(' · '))}</p><p style="line-height:1.6">${esc(p.description||'Ürün açıklaması yakında eklenecektir.')}</p>${p.features?`<div class="campaign"><b>Ürün özellikleri</b><p>${esc(p.features)}</p></div>`:''}<a class="primary" target="_blank" rel="noopener" href="https://wa.me/902247731200?text=${encodeURIComponent('Merhaba, '+name(p)+' hakkında bilgi almak istiyorum.')}">Ürün hakkında bilgi al</a>`;
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-go]');if(nav){go(nav.dataset.go);return}
 if(e.target.closest('[data-back]')){go(previous);return}
 const fav=e.target.closest('[data-fav]');if(fav){const id=fav.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];localStorage.setItem('uysal_favs',JSON.stringify(favorites));render();return}
 const prod=e.target.closest('[data-product]');if(prod&&!e.target.closest('[data-fav]'))showDetail(prod.dataset.product);
 const cat=e.target.closest('[data-category]');if(cat){const id=cat.dataset.category;const matches=catalog.products.filter(p=>String(p.category_id)===String(id));$('#allProducts').innerHTML=matches.map(productCard).join('')||empty('Bu kategoride henüz ürün bulunmuyor.');go('categories');}
});
$('#refresh').addEventListener('click',load);
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
load();
