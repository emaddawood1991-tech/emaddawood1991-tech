// EP36 CONTROLLED TEST: two local mock OpenAI-compatible providers. A = "usage limit reached" (HTTP 429). B = healthy.
const http=require('http'),fs=require('fs');
const hits={A:0,B:0};
function mk(name,port,limited){http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{
 if(q.url.endsWith('/models')){r.setHeader('content-type','application/json');return r.end(JSON.stringify({object:'list',data:[{id:'mock-'+name.toLowerCase(),object:'model'}]}))}
 hits[name]++;fs.writeFileSync('/tmp/t36/mock_hits.json',JSON.stringify(hits));
 if(limited){r.statusCode=429;r.setHeader('content-type','application/json');r.setHeader('retry-after','3600');return r.end(JSON.stringify({error:{message:'usage limit reached - resets in 5 hours',type:'rate_limit_error'}}))}
 let m='mock-b';try{m=JSON.parse(b).model||m}catch(e){}
 r.setHeader('content-type','application/json');r.end(JSON.stringify({id:'cmpl-mock',object:'chat.completion',created:1,model:m,choices:[{index:0,message:{role:'assistant',content:'Answered by provider B (healthy mock).'},finish_reason:'stop'}],usage:{prompt_tokens:9,completion_tokens:8,total_tokens:17}}))})}).listen(port)}
mk('A',9101,true);mk('B',9102,false);console.log('mocks up');
