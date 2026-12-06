export type SubscriptionStatus="active"|"suspended"|"revoked";
export function canTransitionSubscription(from:string,to:SubscriptionStatus){const allowed:Record<SubscriptionStatus,SubscriptionStatus[]>={active:["suspended","revoked"],suspended:["active","revoked"],revoked:[]};return (allowed[from as SubscriptionStatus]??[]).includes(to);}
