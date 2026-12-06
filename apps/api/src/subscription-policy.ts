export type SubscriptionStatus = "active" | "suspended" | "revoked";
const transitions:Record<SubscriptionStatus,SubscriptionStatus[]>={active:["suspended","revoked"],suspended:["active","revoked"],revoked:[]};
export function canTransitionSubscription(from:SubscriptionStatus,to:SubscriptionStatus):boolean{return transitions[from].includes(to);}
export function effectiveSubscriptionStatus(status:SubscriptionStatus,expiresAt?:Date|null,now=new Date()):SubscriptionStatus|"expired"{return status==="active"&&expiresAt&&expiresAt.getTime()<=now.getTime()?"expired":status;}
