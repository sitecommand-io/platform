export const uid=()=>globalThis.crypto.randomUUID();
export const clone=x=>JSON.parse(JSON.stringify(x));
export const money=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(x/100);
export const sectionTypes=['hero','text','image','slideshow','video','services','products','collection','promotion','reviews','contact','booking','footer'];
export const blockTypes=['heading','text','image','button'];
export function section(type='text'){return {id:uid(),type,title:type[0].toUpperCase()+type.slice(1),body:'',image:'',video:'',slides:[],blocks:[],hidden:false,background:'#ffffff',collection:''}}
export function createSite(name='My business',type='other'){
 const shop=['online-store','retail','dropshipping','digital-products'].includes(type), restaurant=type==='restaurant';
 const themes={construction:['#24352d','#f7f5ef','#526b52'],restaurant:['#30271f','#fff8ed','#b25130'],'beauty-wellness':['#43362f','#fbf2ef','#986854'],'real-estate':['#233c45','#f3f5f3','#27586a'],'professional-services':['#223a52','#f4f6f9','#346b8c']};
 const [color,background,button]=themes[type]||['#172e48','#f7f8fa','#176b65'];
 const hero={...section('hero'),title:name,body:shop?'Explore our collection':restaurant?'Discover our menu':'Discover what we can do for you',background,headingSize:'large',spacing:'spacious'};
 const offer={...section(shop||restaurant?'products':'services'),title:restaurant?'Our menu':shop?'Featured products':type==='real-estate'?'Featured properties':'Our services',body:'',background:'#ffffff'};
 const about={...section('text'),title:'About us',body:'',background};
 const contact={...section('contact'),title:restaurant?'Visit us':'Get in touch',body:'',background:'#ffffff'};
 const sections=[hero,offer,about,contact];if(['beauty-wellness','professional-services'].includes(type))sections.splice(3,0,{...section('booking'),title:'Request an appointment',body:''});
 return {name,type,logo:'',theme:{color,background,button,font:'Arial'},pages:[{id:uid(),title:'Home',slug:'home',nav:true,sections}],products:[],coupons:[],shipping:0,tax:0};
}
export function move(list,from,to){if(from<0||to<0||from>=list.length||to>=list.length)return;list.splice(to,0,list.splice(from,1)[0])}
export function duplicate(s){const copy=clone(s);copy.id=uid();copy.blocks=copy.blocks.map(b=>({...b,id:uid()}));return copy}
export const safeUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}};
export const cents=value=>{const n=Number(value);if(!Number.isFinite(n)||n<0||n>1000000)throw Error('Enter a valid price');return Math.round(n*100)};
export function totals(site,cart,code=''){let subtotal=0;const lines=[];for(const item of cart){const p=site.products.find(p=>p.id===item.id&&p.active);const v=p?.variants.find(v=>v.id===item.variant);if(!v||!Number.isInteger(item.qty)||item.qty<1||item.qty>v.stock)throw Error('Product unavailable or insufficient stock');if(lines.some(l=>l.variant===v.id))throw Error('Duplicate cart entry');subtotal+=v.price*item.qty;lines.push({id:p.id,variant:v.id,name:p.name,option:v.name,qty:item.qty,price:v.price})}const coupon=site.coupons.find(c=>c.code===code.trim().toUpperCase()&&c.active);const discount=coupon?Math.round(subtotal*Math.min(100,Math.max(0,coupon.percent))/100):0;const shipping=lines.length?site.shipping:0;const tax=Math.round((subtotal-discount)*site.tax/100);return {lines,subtotal,discount,shipping,tax,total:subtotal-discount+shipping+tax}}
export function orderRequest(site,cart,customer,code=''){if(!customer.name.trim()||!/^\S+@\S+\.\S+$/.test(customer.email)||!cart.length)throw Error('Name, email and cart are required');const t=totals(site,cart,code);return {id:uid(),created:new Date().toISOString(),status:'requested',payment:'unpaid',customer:clone(customer),...t}}
export const transitions={requested:['confirmed','cancelled'],confirmed:['shipped','cancelled'],shipped:['delivered'],delivered:['returned'],cancelled:[],returned:[]};
export function changeOrder(site,order,next){if(!transitions[order.status]?.includes(next))throw Error('Invalid order transition');if(next==='confirmed'){for(const l of order.lines){const v=site.products.find(p=>p.id===l.id)?.variants.find(v=>v.id===l.variant);if(!v||v.stock<l.qty)throw Error('Insufficient stock')}for(const l of order.lines)site.products.find(p=>p.id===l.id).variants.find(v=>v.id===l.variant).stock-=l.qty}if(next==='cancelled'&&order.status==='confirmed'){for(const l of order.lines){const v=site.products.find(p=>p.id===l.id)?.variants.find(v=>v.id===l.variant);if(v)v.stock+=l.qty}}order.status=next}
export function publicSite(site){const p=clone(site);p.products=p.products.filter(p=>p.active);return p}
export function slugify(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)}
