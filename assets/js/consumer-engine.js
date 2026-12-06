/* Consumer finance maths; amounts in pounds, rates in percent. */
(function(root){
'use strict';
const check=(...xs)=>{if(xs.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0||x>1e12))throw new RangeError('Enter valid non-negative figures.');};
const integer=(x,min,max)=>{if(!Number.isInteger(x)||x<min||x>max)throw new RangeError('Check the number of months or weeks.');};
function mortgage(balance,rate,months,extra=0,lump=0){
 check(balance,rate,extra,lump);integer(months,1,600);if(rate>30||lump>balance)throw new RangeError('Check the interest rate and lump sum.');
 const r=rate/1200,payment=r?balance*r/-Math.expm1(-months*Math.log1p(r)):balance/months;
 function run(b,over){let interest=0,n=0;while(b>0.000001&&n<months){const i=b*r;interest+=i;b=Math.max(0,b+i-Math.min(b+i,payment+over));n++;}return {interest,months:n};}
 const base=run(balance,0),changed=run(balance-lump,extra);
 return {payment,interest:base.interest,overInterest:changed.interest,saved:base.interest-changed.interest,months:changed.months,monthsSaved:base.months-changed.months};
}
function moving(price,sale,deposit,agent,legal,survey,removal,other,tax){
 check(price,sale,deposit,agent,legal,survey,removal,other,tax);if(deposit>price||agent>100)throw new RangeError('Check the deposit and agent percentage.');
 const selling=sale*agent/100,total=selling+legal+survey+removal+other+tax;
 return {selling,total,cash:deposit+total};
}
function car(months,price,resale,leaseInitial,leaseMonthly,leaseFees,pcpDeposit,pcpMonthly,pcpFinal,pcpFees){
 integer(months,1,120);check(price,resale,leaseInitial,leaseMonthly,leaseFees,pcpDeposit,pcpMonthly,pcpFinal,pcpFees);
 if(resale>price)throw new RangeError('Resale value must not exceed purchase price.');
 const buy=price-resale,lease=leaseInitial+(months-1)*leaseMonthly+leaseFees,pcpReturn=pcpDeposit+months*pcpMonthly+pcpFees,pcpKeep=pcpReturn+pcpFinal-resale;
 return {buy,lease,pcpReturn,pcpKeep};
}
function childcare(rate,hours,weeks,fundedHours,fundedWeeks,extras){
 check(rate,hours,fundedHours,extras);integer(weeks,1,52);integer(fundedWeeks,0,52);
 if(hours>168||fundedHours>hours||fundedWeeks>weeks)throw new RangeError('Funded hours and weeks cannot exceed attendance.');
 const gross=rate*hours*weeks+extras,discount=rate*fundedHours*fundedWeeks,net=gross-discount;
 return {gross,discount,net,month:net/12,week:net/weeks};
}
function savings(start,monthly,aer,months){
 check(start,monthly,aer);integer(months,1,600);if(aer>50)throw new RangeError('Enter an annual interest rate between 0 and 50%.');
 const r=Math.expm1(Math.log1p(aer/100)/12),growth=Math.pow(1+r,months),contributions=start+monthly*months;
 const end=start*growth+monthly*(r?Math.expm1(months*Math.log1p(r))/r:months);
 return {end,contributions,interest:end-contributions};
}
const api={mortgage,moving,car,childcare,savings};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HMAConsumer=api;
})(typeof window!=='undefined'?window:globalThis);
