type ContactProfile = { appId:string; fields:{label:string;value:string}[] };
type ContactLookup = 'appId'|'mobile'|'email';

// A public status match is not proof of identity. Do not look up additional private
// contact details here. Use only the applicant's own input or verified profile.
export function performerStatusWhatsApp(type:ContactLookup, identifier:string, references:string[], profile?:ContactProfile|null) {
  const clean=(value:string)=>value.trim().replace(/[\r\n]+/g,' ');
  const field=(label:string)=>profile?.fields.find(item=>item.label===label)?.value;
  const appId=clean(profile?.appId || references.join(', ') || (type==='appId'?identifier:''));
  const mobile=clean(field('Registered mobile') || (type==='mobile'?identifier:''));
  const email=clean(field('Email') || (type==='email'?identifier:''));
  const message=[
    'Hello GGL Team, I want my detail form to submit.',
    '',
    ...(appId?[`Application No.: ${appId}`]:[]),
    ...(mobile?[`Mobile No.: ${mobile}`]:[]),
    ...(email?[`Email: ${email}`]:[]),
    '',
    ...(!profile?['Please use my search reference above to locate my registration.']:[]),
    'Please send me my personal detailed-form link.'
  ].join('\n');
  return `https://wa.me/918423858424?text=${encodeURIComponent(message)}`;
}
