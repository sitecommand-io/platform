import {businessType,isConstruction} from './business-types.mjs';
export const isShop=type=>['online-store','dropshipping','retail','digital-products'].includes(type);
export function launchTasks(profile={},workspace=null){
 const id=businessType(profile.businessType).id,shop=isShop(id),construction=isConstruction(id),draft=workspace?.draft;
 const task=(key,title,description,href,state='todo')=>({key,title,description,href,state});
 const tasks=[
 task('profile','Confirm your business details','Name, contact information and location.','platform.html#settings',profile.companyName&&(profile.bizPhone||profile.phone)&&profile.city?'done':'todo'),
 task('website','Build your website',construction?'Choose a layout, add your logo, services and project photos.':'Personalize your homepage, navigation and brand.',''+(construction?'siteeditor.html':'universal-studio.html?tab=Editor'),construction?'review':draft?'review':'todo')
 ];
 if(shop){
 tasks.push(task('products','Add your first product','Add photos, price, stock and activate the product.','universal-studio.html?tab=Products',draft?.products?.some(p=>p.active&&p.name&&p.variants?.some(v=>v.price>0))?'done':'todo'));
 if(id==='dropshipping')tasks.push(task('suppliers','Find and review suppliers','Review supplier catalog and connection requirements. Automatic fulfillment requires a live provider.','universal-studio.html?tab=Suppliers','provider'));
 if(id==='digital-products')tasks.push(task('delivery','Plan digital delivery','Download fulfillment needs a configured delivery workflow. Do not promise automatic downloads.','universal-studio.html?tab=Settings','provider'));
 else tasks.push(task('shipping','Configure shipping and tax','Review shipping charges and manual tax settings.','universal-studio.html?tab=Settings','review'));
 tasks.push(task('payments','Connect live payments','Checkout currently supports unpaid order requests; payment processing is not connected.','universal-studio.html?tab=Settings','provider'),task('channels','Review sales channels','Connect marketplace accounts when provider configuration is ready.','universal-studio.html?tab=Channels','provider'),task('orders','Test the customer ordering journey','Check a product, cart and test order in the isolated demo.','universal-studio.html?demo=1&tab=Products','review'));
 }else if(construction){
 tasks.push(task('services','Add services and project photos','List the jobs you do and show completed work.','siteeditor.html',profile.services?.length?'review':'todo'),task('projects','Set up projects and leads','Create projects, track customers and organize work.','business-hub.html','review'),task('estimate','Review your estimate and inquiry flow','Check your business phone and customer contact details.','platform.html#aisetup','review'));
 }else if(id==='real-estate'){
 tasks.push(task('properties','Prepare a property showcase','Add property photos, details and contact sections.','universal-studio.html?tab=Editor','review'),task('investment','Set up investment tracking','Review your acquisition and deal research tools.','investment-center.html','review'));
 }else if(id==='restaurant'){
 tasks.push(task('menu','Create your menu','Use product listings for menu items, prices and photos.','universal-studio.html?tab=Products',draft?.products?.some(p=>p.active)?'review':'todo'),task('hours','Add opening hours and contact details','Use a text or contact section for hours, location and ordering instructions.','universal-studio.html?tab=Editor','review'),task('ordering','Review pickup and delivery','Unpaid order requests are available; live POS, payment and delivery connections are not configured.','universal-studio.html?tab=Orders','provider'));
 }else{
 tasks.push(task('offer','List services and prices','Add descriptions, photos, pricing or consultation information.','universal-studio.html?tab=Editor','review'),task('customers','Organize customers and follow-ups','Manage customers, tasks and business plans.','business-hub.html','review'));
 if(['beauty-wellness','professional-services'].includes(id))tasks.push(task('booking','Plan appointment requests','Add booking instructions; automated scheduling is not connected.','universal-studio.html?tab=Editor','provider'));
 }
 tasks.push(task('marketing','Plan your first promotion','Create a campaign draft for review.','business-hub.html','review'),task('domain','Review website address','Check the available preview and domain; production publication is subject to configuration.','platform.html#domain',profile.slug?'review':'todo'),task('launch','Review before launch','Check mobile and desktop, contact flow and applicable provider readiness.',''+(construction?'siteeditor.html':'universal-studio.html?tab=Editor'),'review'));
 return tasks;
}
export const statusText={done:'Complete',todo:'To do',review:'Review',provider:'Connection required'};
