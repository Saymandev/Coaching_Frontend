export type GeneratorSeed={batchId:string;strategy:'mistaken'|'hard';count:number;topic?:{subject:string;paper?:string;chapter?:string}};
export function recommendationUrl(seed:GeneratorSeed){
 const p=new URLSearchParams({smartBatch:seed.batchId,smartStrategy:seed.strategy,smartCount:String(seed.count)});
 if(seed.topic){p.set('smartSubject',seed.topic.subject);if(seed.topic.paper!==undefined)p.set('smartPaper',seed.topic.paper);if(seed.topic.chapter!==undefined)p.set('smartChapter',seed.topic.chapter);}
 return '/admin/exams?'+p.toString();
}
export function parseGeneratorSeed(p:URLSearchParams):GeneratorSeed|null{
 const batchId=p.get('smartBatch')??'',strategy=p.get('smartStrategy'),count=Number(p.get('smartCount')),subject=p.get('smartSubject'),paper=p.get('smartPaper'),chapter=p.get('smartChapter');
 if(!/^[a-f0-9]{24}$/i.test(batchId)||(strategy!=='mistaken'&&strategy!=='hard')||!Number.isSafeInteger(count)||count<1||count>200)return null;
 if(subject!==null&&(!subject.trim()||subject.length>100)||paper!==null&&paper.length>100||chapter!==null&&chapter.length>200||subject===null&&(paper!==null||chapter!==null))return null;
 return {batchId,strategy,count,...(subject!==null?{topic:{subject,...(paper!==null?{paper}:{}),...(chapter!==null?{chapter}:{})}}:{})};
}
