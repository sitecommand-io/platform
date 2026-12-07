import {businessType,isConstruction} from './business-types.mjs';
export function normalizePhone(value) {
  const raw=String(value||'').trim().replace(/[\s().-]/g,'');
  const phone=/^\d{10}$/.test(raw)?'+1'+raw:raw;
  if(!/^\+[1-9]\d{7,14}$/.test(phone))throw new Error('Enter a valid phone number including country code.');
  return phone;
}
export function validateSchedule(time, zone) {
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new Error('Choose a valid update time.');
  try { new Intl.DateTimeFormat('en-US',{timeZone:zone}).format(); } catch { throw new Error('Choose a valid time zone.'); }
  return {time,zone};
}
export function nextActions(profile={}) {
  if(!isConstruction(profile.businessType))return [...businessType(profile.businessType).steps];
  const items=[];
  if(!profile.slug)items.push('Set your website address');
  if(!profile.tagline || !profile.about)items.push('Complete your website content');
  if(!Array.isArray(profile.services)||!profile.services.length)items.push('Add your services');
  if(!profile.aiPhone)items.push('Set up your AI business number');
  return items.length?items:['Review your website and follow up on new leads'];
}
