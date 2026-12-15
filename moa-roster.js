export const keyOf=i=>'additional_student_'+i;
export function roster(manifest,v){
 const t=manifest.templates.find(t=>t.id==='moa');
 const blocks=t.pdfLayout.blocks;
 const list=blocks.findIndex(b=>b.type==='paragraph'&&JSON.stringify(b).includes('additional_student_2'));
 const sig=blocks.findIndex(b=>b.type==='columns'&&JSON.stringify(b).includes('additional_student_3'));
 if(list<0||sig<0)throw Error('Update the MOA template before previewing.');
 const rows=[],signatures=[];
 for(let i=1;i===1||Object.hasOwn(v,keyOf(i));i++){
  const k=i===1?'student_full_name':keyOf(i);
  if(i>3){
   manifest.fields[k]={...manifest.fields.additional_student_2,label:'Student '+i+' full name',required:true};
   if(!t.fields.includes(k))t.fields.push(k);
   signatures.push(JSON.parse(JSON.stringify(blocks[sig]).replaceAll(keyOf(3),k)));
  }
  rows.push({...blocks[list],runs:[{text:i+'. {'+k+'}',bold:true}],keepWithNext:false,pageBreak:false});
 }
 blocks.splice(sig+1,0,...signatures);
 blocks.splice(list,1,...rows);
 return t;
}
export function checkNames(v){
 const seen=new Set();
 for(let i=1;i===1||Object.hasOwn(v,keyOf(i));i++){
  const name=(v[i===1?'student_full_name':keyOf(i)]||'').trim().normalize('NFC').replace(/\s+/g,' ').toLowerCase();
  if(!name)throw Error('Enter student '+i+'’s name or remove the empty row.');
  if(seen.has(name))throw Error('Student '+i+' is already listed. Enter each name once.');
  seen.add(name)
 }
}
