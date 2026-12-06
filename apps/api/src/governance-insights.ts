export type GovernanceRiskInput={lifecycle:"draft"|"active"|"deprecated"|"retired";overdueReviews:number;sunsetVersions:number;requestCount:number;errorCount:number};
export function calculateGovernanceRisk(input:GovernanceRiskInput){
 const reviewPenalty=Math.min(30,Math.max(0,input.overdueReviews)*15);
 const lifecyclePenalty=input.lifecycle==="retired"?25:input.lifecycle==="deprecated"?15:0;
 const sunsetPenalty=Math.min(20,Math.max(0,input.sunsetVersions)*10);
 const errorRate=input.requestCount>0?Math.max(0,input.errorCount)/input.requestCount:null;
 const errorPenalty=errorRate===null?0:errorRate>=0.1?20:errorRate>=0.05?10:0;
 const score=Math.max(0,100-reviewPenalty-lifecyclePenalty-sunsetPenalty-errorPenalty);
 return {score,band:score>=85?"healthy":score>=65?"attention":score>=40?"at_risk":"critical",penalties:{overdueReviews:reviewPenalty,lifecycle:lifecyclePenalty,sunsetVersions:sunsetPenalty,errorRate:errorPenalty},errorRate,usageAvailable:input.requestCount>0};
}
