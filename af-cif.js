'use strict';
// Limited to the single-chain protein ATOM loop produced by AlphaFold Server.
// Only an allowlist of atomic fields is exported. No other input text is copied.
const afCif = (() => {
 const aa = Object.fromEntries('ALA ARG ASN ASP CYS GLN GLU GLY HIS ILE LEU LYS MET PHE PRO SER THR TRP TYR VAL UNK'.split(' ').map((x,i)=>[x,'ARNDCQEGHILKMFPSTWYVX'[i]]));
 const columns = 'group_PDB id type_symbol label_atom_id label_alt_id label_comp_id label_asym_id label_entity_id label_seq_id pdbx_PDB_ins_code Cartn_x Cartn_y Cartn_z occupancy B_iso_or_equiv auth_seq_id auth_asym_id pdbx_PDB_model_num'.split(' ');
 const notice = 'By using this information, you agree to AlphaFold Server Output Terms of Use found at alphafoldserver.com/output-terms\n\nhttps://alphafoldserver.com/output-terms\nNon-commercial use only. Top-ranked AlphaFold Server monomer prediction.\nAbDepo re-export of the atom coordinates and confidence values. Job metadata omitted.\nAbramson et al., Nature (2024). https://doi.org/10.1038/s41586-024-07487-w\n';
 function check(ok,message){ if(!ok)throw Error(message) }
 function parse(text,m,expected=''){
   check(/^SEQ\d{3}$/.test(m.seq)&&text.length<=4000000,'Invalid file or model ID');
   const lines=text.split(/\r?\n/).map(l=>l.trim());
   const head=lines.findIndex(l=>/^_atom_site\./i.test(l));
   check(head>0&&lines[head-1].toLowerCase()==='loop_','Missing ATOM loop');
   let i=head;
   const keys=[];
   while(i<lines.length&&/^_atom_site\./i.test(lines[i]))keys.push(lines[i++].slice(11).toLowerCase());
   const pos=Object.fromEntries(keys.map((k,j)=>[k,j]));
   const get=(a,k,d='')=>a[pos[k.toLowerCase()]]??d;
   const numeric=(s,lo,hi)=>/^-?(?:\d{1,5}(?:\.\d{0,8})?|\.\d{1,8})$/.test(s)&&+s>=lo&&+s<=hi;
   const rows=[],res=[];
   let chain='',group='';
   for(;i<lines.length;i++){
     if(!lines[i])continue;
     if(/^(#|loop_|_|data_)/i.test(lines[i]))break;
     const a=lines[i].split(/\s+/).map(x=>x.replace(/^(['"])([A-Z0-9]+)\1$/,'$2'));
     check(a.length===keys.length&&get(a,'group_PDB')==='ATOM','Unexpected atom format');
     const atom=get(a,'label_atom_id'),comp=get(a,'label_comp_id'),id=get(a,'label_seq_id'),el=get(a,'type_symbol');
     const ch=get(a,'label_asym_id'),entity=get(a,'label_entity_id','1');
     if(!chain){chain=ch;group=entity}
     check(ch===chain&&/^[A-Z]$/.test(ch)&&group===entity&&get(a,'pdbx_PDB_model_num','1')==='1','Expected one monomer');
     check(['.','?'].includes(get(a,'label_alt_id','.'))&&['.','?'].includes(get(a,'pdbx_PDB_ins_code','?')),'Unsupported alternate sites');
     check(/^[CNOSH]$/.test(el)&&atom.startsWith(el)&&/^[A-Z][A-Z0-9]{0,3}$/.test(atom)&&Object.hasOwn(aa,comp),'Unexpected atom or residue');
     check(/^[1-9]\d{0,3}$/.test(id)&&(+id===res.length+1||+id===res.length),'Nonconsecutive residue IDs');
     if(+id>res.length)res.push({comp,atoms:Object.create(null)});
     const r=res[res.length-1];
     check(r.comp===comp&&!r.atoms[atom],'Ambiguous residue or repeated atom');
     const xyz=['x','y','z'].map(axis=>get(a,'Cartn_'+axis)),occ=get(a,'occupancy','1.00'),b=get(a,'B_iso_or_equiv');
     check(xyz.every(x=>numeric(x,-9999,9999))&&numeric(b,0,100)&&numeric(occ,0,1),'Invalid coordinates or confidence');
     r.atoms[atom]=xyz.map(Number);
     if(atom==='CA')r.confidence=Number(b);
     rows.push(['ATOM',rows.length+1,el,atom,'.',comp,chain,1,id,'?',...xyz,occ,b,id,chain,1].join(' '));
   }
   check(!lines.slice(i).some(l=>/^(_atom_site\.|data_|ATOM\s|HETATM\s)/i.test(l)),'Unexpected additional sites');
   check(res.length===m.aa&&res.every(r=>['CA','C','O','N'].every(k=>r.atoms[k])),'Backbone or length mismatch');
   if(expected)check(expected===res.map(r=>aa[r.comp]).join(''),'Sequence differs from request');
   const output=['data_'+m.seq,'#',...notice.trim().split('\n').map(l=>'# '+l),'#','_entry.id '+m.seq,
    "_struct.title 'AlphaFold Server prediction "+m.seq+" (rank 1)'",
    "_exptl.entry_id "+m.seq,"_exptl.method 'THEORETICAL MODEL'",'#','_entity.id 1','_entity.type polymer',
    '_entity_poly.entity_id 1','_entity_poly.type polypeptide(L)','_struct_asym.id '+chain,'_struct_asym.entity_id 1','#',
    'loop_','_entity_poly_seq.entity_id','_entity_poly_seq.num','_entity_poly_seq.mon_id','_entity_poly_seq.hetero',
    ...res.map((r,j)=>'1 '+(j+1)+' '+r.comp+' n'),'#','loop_',...columns.map(c=>'_atom_site.'+c),...rows,'#',''].join('\n');
   return {m,output,res,atomCount:rows.length};
 }
 return {parse,notice,check};
})();
