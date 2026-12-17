export const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),date=s=>new Date(s+'T12:00'),add=(s,x)=>{let d=date(s);d.setDate(d.getDate()+x);return key(d)},dow=s=>(date(s).getDay()+6)%7,mon=s=>add(s,-dow(s)),now=()=>key(new Date()),names=['Fuerza','Animal Flow','Potencia','Express','Descanso','Test de barra'],seq=[[1,1,1,1,1,1],[2,1,2,1,2],[2,2,2,2,2],[2,2,2,2,2,2]]
export function build(k,w,r){
let groups=[],round=(name,count,str)=>{for(let j=1;j<=count;j++)groups.push([name+' · '+j+'/'+count,str.split('|').map(a=>{let [e,t]=a.split(':');return [e,t,parseInt(t),false]})])},pull=a=>groups.push(['Dominadas · '+a.length+' series',a.map(t=>['Dominadas',String(t),t,false])])
if(k==0){pull(seq[w]);round('Fuerza',3,'Flexiones:10–15|Búlgaras:8 por pierna|Pike push-ups:6–8|Puente unilateral:10 por pierna|Plancha:30 s');round('Finisher',3,'Burpees:5|Climbers:20')}
if(k==1){round('Activación',2,'Beast hold:20 s|Cat-cow:5|Puente:10|Sentadillas:10');round('Flow',r,'Sentadillas:20|Flexiones:12|Zancadas atrás:20|Remo mochila:12 por lado|Beast to front kick:10|Side kickthrough:10|Climbers:30');round('Core',2,'Plancha lateral:30 s por lado|Dead bug:10|Beast hold:20 s')}
if(k==2){pull([1,1,1,1,1]);round('Fuerza',3,'Flexiones tempo:10|Zancadas atrás:16|Sentadillas con pausa:12|Puente:15|Plancha lateral:20 s por lado');round('EMOM · 3 min',2,'Burpees:5|Climbers:20|Side kickthrough:10')}
if(k==3)round('Express',r,'Sentadillas:20|Flexiones:10|Zancadas:20|Climbers:30')
if(k==5)pull([1])
return {k,w,r,groups}}

export const all=d=>d.groups.flatMap(g=>g[1]);
export const done=d=>all(d).filter(a=>a[3]);
export const full=d=>all(d).length>0 && done(d).length===all(d).length;
export const score=db=>Object.values(db.days).reduce((n,d)=>n+done(d).length*5+(full(d)?25:0),0);
export const validDate=t=>typeof t==='string' && /^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(date(t)) && key(date(t))===t;
export const fresh=(t=now())=>({schema:1,start:dow(t)?add(mon(t),7):mon(t),days:{}});
export function plan(db,t){
  if(db.days[t])return db.days[t];
  const w=Math.max(0,Math.min(3,Math.round((date(mon(t))-date(db.start))/604800000)));
  return build([0,4,1,4,2,4,4][dow(t)],w,3);
}
export function validate(x){
  if(!x || (x.schema!==undefined && x.schema!==1) || !validDate(x.start) || !x.days || typeof x.days!=='object' || Array.isArray(x.days)) throw Error('Formato no compatible');
  const y={schema:1,start:x.start,days:{}};
  for(const [t,d] of Object.entries(x.days)){
    if(!validDate(t)||!d||!Number.isInteger(d.k)||d.k<0||d.k>5||!Number.isInteger(d.w)||!seq[d.w]||![3,4,5].includes(d.r)||!Array.isArray(d.groups))throw Error('Registro inválido');
    const a=build(d.k,d.w,d.r);
    if(a.groups.length!==d.groups.length)throw Error('Grupos incompletos');
    a.groups.forEach(([title,rows],g)=>{
      const incoming=d.groups[g];
      if(!Array.isArray(incoming)||incoming[0]!==title||!Array.isArray(incoming[1])||incoming[1].length!==rows.length)throw Error('Series incompletas');
      rows.forEach((row,i)=>{
        const v=incoming[1][i];
        if(!Array.isArray(v)||v[0]!==row[0]||v[1]!==row[1]||!Number.isInteger(v[2])||v[2]<1||v[2]>999||typeof v[3]!=='boolean')throw Error('Serie inválida');
        row[2]=v[2];row[3]=v[3];
      });
    });
    y.days[t]=a;
  }
  return y;
}
