import {generateDocument,getManifest,downloadFilename} from './autofill-engine.js';
import {roster,checkNames,keyOf} from './moa-roster.js';
async function read(path){
 const r=await fetch(new URL(path,import.meta.url));
 if(!r.ok)throw Error('Unable to load the MOA template. Please retry.');
 return new Uint8Array(await r.arrayBuffer())
}
export async function prepareDownload(id,values,format){
 checkNames(values);
 const manifest=structuredClone(await getManifest()),t=roster(manifest,values);
 const opts={manifest,values,templateId:id,format};
 if(format==='pdf'){
  [opts.templateBytes,opts.fontBytes,opts.boldFontBytes]=await Promise.all([t.pdf,t.font,t.boldFont].map(read));
 }else{
  const [{default:Zip},bytes]=await Promise.all([import('./vendor/roster-zip.js'),read('./templates/autofill/moa-roster.docx')]);
  const zip=new Zip(bytes);
  let xml=zip.file('word/document.xml').asText();
  const row=xml.match(/<w:tr(?=[ >])(?:(?!<\/w:tr>)[\s\S])*?additional_student_3[\s\S]*?<\/w:tr>/)?.[0];
  if(!row)throw Error('Missing signature row.');
  let lines='',more='';
  for(let i=4;Object.hasOwn(values,keyOf(i));i++){
   lines+='<w:br/><w:t>'+i+'. {'+keyOf(i)+'}</w:t>';
   more+=row.replaceAll(keyOf(3),keyOf(i)).replace(/ w14:(paraId|textId)="[^"]+"/g,'')
  }
  xml=xml.replace(row,row+more).replace('{/additional_student_3}</w:t>', '{/additional_student_3}</w:t>'+lines);
  zip.file('word/document.xml',xml);
  opts.templateBytes=zip.generate({type:'uint8array'});
 }
 const bytes=await generateDocument(opts);
 let filename=downloadFilename(id,values,format);
 try{const {documentFilename}=await import('./document-names.js');filename=documentFilename(id,values,format)}catch{}
 return {filename,blob:new Blob([bytes],{type:format==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
}
