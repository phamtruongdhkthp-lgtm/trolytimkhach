const fs=require('fs');const h=fs.readFileSync(process.argv[2],'utf8');
const re=/const ([A-Za-z0-9_]+) = `/g;let m,n=0,bad=0,skip=0;
while((m=re.exec(h))){const st=m.index+m[0].length-1;let k=st+1,dep=0;
 // tìm dấu ` đóng (bỏ qua \` và ${...})
 let ok=true;while(k<h.length){const c=h[k];if(c==='\\'){k+=2;continue;}if(c==='$'&&h[k+1]==='{'){ok=false;break;}if(c==='`')break;k++;}
 if(!ok){skip++;continue;}const lit=h.slice(st,k+1);let v;try{v=eval(lit);}catch(e){console.log('EVAL',m[1],e.message);continue;}
 if(!/^\s*\(/.test(v))continue;n++;try{new Function('return '+v);}catch(e){bad++;console.log('BAD',m[1],'-',e.message);}}
console.log('checked',n,'bad',bad,'skipped(with ${})',skip);
