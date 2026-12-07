export const plans={
 starter:{name:'Starter',price:9700,features:['website','store','crm','invoices','planning'],limits:{websites:1,employees:1}},
 professional:{name:'Professional',price:19700,features:['website','store','crm','invoices','planning','domain','suppliers','fulfillment','ai','marketing','finance'],limits:{websites:1,employees:5}},
 business:{name:'Business',price:29700,features:['website','store','crm','invoices','planning','domain','suppliers','fulfillment','ai','marketing','finance','channels','team','reporting','multipleWebsites'],limits:{websites:5,employees:25}}
};
export const planKey=x=>x==='elite'?'business':Object.hasOwn(plans,x)?x:null;
export const features=['website','store','domain','suppliers','fulfillment','ai','marketing','finance','crm','invoices','planning','channels','team','reporting','multipleWebsites'];
export function entitlement(record,feature){const key=planKey(record?.plan);return !!key&&['active','trialing'].includes(record?.status)&&plans[key].features.includes(feature)&&record?.disabledFeatures?.includes(feature)!==true}
export function adminRecord(input){const plan=planKey(input.plan);if(!plan||!['trialing','active','paused','cancelled','pending'].includes(input.status))throw Error('Invalid plan or status');const disabledFeatures=[...new Set(input.disabledFeatures||[])];if(disabledFeatures.some(x=>!features.includes(x)))throw Error('Unknown feature');return {plan,status:input.status,disabledFeatures}}
export function subscriptionSummary(records){return {total:records.length,active:records.filter(x=>x.status==='active').length,trialing:records.filter(x=>x.status==='trialing').length,nominalMRR:records.filter(x=>x.status==='active').reduce((n,x)=>n+(plans[planKey(x.plan)]?.price||0),0)}}
