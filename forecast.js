// Illustrative extrapolation of the last two observed samples. No future frames or ML confidence.
export function projectTrend(data,key,horizon=600){
 const a=data.at(-2),b=data.at(-1);if(!a||!b||![a[key],b[key],a.at,b.at].every(Number.isFinite)||b.at<=a.at)return null;
 const drift=(b[key]-a[key])/(b.at-a.at)*horizon;
 const cap=Math.max(Math.abs(b[key])*.25,.05);
 return {at:b.at+horizon,value:Math.max(0,b[key]+Math.max(-cap,Math.min(cap,drift))),horizon,method:'Демо-экстраполяция'};
}
