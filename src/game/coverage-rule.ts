/** Only affected Easy country scopes get new record/resume identities. Old keys remain intact. */
export function coverageRule(scope:string,expanded:boolean){return !expanded&&['world','africa','eastern-africa'].includes(scope)?'somalia-unified-v1':undefined;}
export const coverageSuffix=(scope:string,expanded:boolean)=>{const rule=coverageRule(scope,expanded);return rule?`:${rule}`:'';};
