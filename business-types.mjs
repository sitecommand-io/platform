const types=[
 ['online-store','Online store','🛍️','Sell your own physical products','Product catalog','Retail storefront',['Define product categories','Prepare product photos and pricing','Plan shipping and payments']],
 ['dropshipping','Dropshipping','📦','Source products from suppliers','Supplier marketplace','Product-focused storefront',['Choose your product niche','Research supplier and shipping options','Prepare product pricing']],
 ['construction','Construction','🏗️','Manage projects, leads and crews','Project management','Contractor website',['Add your services','Review your website','Set up your business phone']],
 ['restaurant','Restaurant / food','🍽️','Menus, food orders and reservations','Menu and ordering','Restaurant menu',['Prepare menu categories and prices','Add opening hours','Plan pickup and delivery']],
 ['real-estate','Real estate','🏠','Property listings and investment','Property research','Property showcase',['Define your target market','Prepare property photos','Review investment tools']],
 ['professional-services','Professional services','💼','Consulting, appointments and quotes','Booking and contacts','Service landing page',['List your services','Set your business hours','Plan consultation bookings']],
 ['retail','Retail store','🏪','Manage physical and online retail','Inventory','Retail storefront',['Organize your product categories','Prepare inventory records','Plan online sales']],
 ['beauty-wellness','Beauty & wellness','✨','Appointments and treatments','Booking and services','Beauty portfolio',['List treatments and prices','Set business hours','Prepare booking policies']],
 ['digital-products','Digital products','💻','Sell downloads and digital content','Digital catalog','Digital product showcase',['Prepare product descriptions','Organize downloadable files','Plan delivery and licensing']],
 ['other','Other business','◈','Customize your own business workspace','Business tools','Business landing page',['Describe your business','Prepare brand assets','Choose your business goals']]
];
export const BUSINESS_TYPES=Object.freeze(types.map(([id,label,icon,description,focus,template,steps])=>Object.freeze({id,label,icon,description,focus,template,steps:Object.freeze(steps)})));
export const isBusinessType=id=>BUSINESS_TYPES.some(t=>t.id===id);
export const businessType=id=>BUSINESS_TYPES.find(t=>t.id===id)||BUSINESS_TYPES.find(t=>t.id==='construction');
export const isConstruction=id=>businessType(id).id==='construction';
export const questionsFor=id=>isConstruction(id)?[
 'Can I get your first and last name please?','What type of work are you looking to have done?','What is the property address where the work needs to be done?','Are you the homeowner or property owner?','What is your timeline for this project?','Do you have a rough budget in mind?','Are you interested in selling the property? We buy homes for cash.'
]:['May I have your name?','How can we help you today?','What is the best way to contact you?','Is there anything else you would like us to know?'];
export function initialBusinessProfile(id,city,state,tagline='',services=[]){
 if(!isBusinessType(id))throw new Error('Choose a valid business type.');
 return {businessType:id,businessOnboardingVersion:1,tagline:tagline.trim()||(isConstruction(id)?'Professional Construction Services in '+city+', '+state:businessType(id).label+' · '+city+', '+state),services:isConstruction(id)?(services.length?services:['General Contracting']):services,questions:questionsFor(id),...(isConstruction(id)?{}:{websitePending:true})};
}
export function setupSteps(profile={}){
 const selected=businessType(profile.businessType);
 const steps=[{label:'Add your company information',done:!!profile.companyName},{label:'Choose your business type',done:isBusinessType(profile.businessType)||!profile.businessType},{label:'Add your business contact number',done:!!(profile.bizPhone||profile.phone)},{label:'Set your brand color',done:!!profile.color}];
 if(selected.id==='construction')steps.push({label:'Set up your website address',done:!!profile.slug},{label:'Add your services',done:Array.isArray(profile.services)&&profile.services.length>0});
 return steps;
}
export function mountBusinessPicker(root,{value='',name='business-type',onChange=()=>{}}={}){
 root.replaceChildren();
 const group=document.createElement('div');group.className='sc-business-options';group.setAttribute('role','radiogroup');group.setAttribute('aria-label','Business type');
 for(const t of BUSINESS_TYPES){
 const label=document.createElement('label');label.className='sc-business-option';
 const radio=document.createElement('input');radio.type='radio';radio.name=name;radio.value=t.id;radio.checked=value===t.id;radio.addEventListener('change',()=>{if(radio.checked)onChange(t.id);});
 const icon=document.createElement('span');icon.className='sc-business-icon';icon.textContent=t.icon;icon.setAttribute('aria-hidden','true');
 const copy=document.createElement('span');const title=document.createElement('strong');title.textContent=t.label;const desc=document.createElement('small');desc.textContent=t.description;copy.append(title,desc);
 label.append(radio,icon,copy);group.append(label);
 }
 root.append(group);return group;
}
