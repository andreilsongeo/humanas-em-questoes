// Humanas em Questões — aplicativo (modo professor)
const Q=BANCO.questoes, sel=new Set(), F={disc:new Set(),ano:new Set(),apl:new Set()};
let limite=60, filtradas=Q;
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function chips(el,valores,chave,rotulo){const c=$(el);valores.forEach(v=>{const b=document.createElement('button');b.className='chip';b.textContent=rotulo?rotulo(v):v;
 b.onclick=()=>{F[chave].has(v)?F[chave].delete(v):F[chave].add(v);b.classList.toggle('on');aplicar()};c.appendChild(b)})}
chips('f-disc',['Geografia','História','Sociologia','Filosofia'],'disc');
chips('f-ano',[2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026],'ano');
const rotuloApl=v=>({'regular':'Regular','reaplicacao/PPL':'Reaplicação/PPL','2a-aplicacao':'2ª aplicação','3a-aplicacao':'3ª aplicação'}[v]||v);
chips('f-apl',['regular','reaplicacao/PPL','2a-aplicacao','3a-aplicacao'],'apl',rotuloApl);
// Filtros em cascata: cada dropdown mostra só o que existe no recorte
// definido pelos filtros acima dele (disciplina/ano/aplicação → Tema →
// Subtema → habilidade → apoio), com a contagem de questões de cada opção.
// Nomenclatura (decisão de Andreilson): "Tema" exibido = campo subtema dos
// dados (taxonomia fechada da disciplina); "Subtema" exibido = campo tema
// dos dados (descritivo, quase único por questão). Dados inalterados.
// Seleção que fica inválida ao mudar um filtro acima é limpa automaticamente.
function recorte(nivel){const tema=$('f-tema').value,sub=$('f-sub').value,hab=$('f-hab').value;
 return Q.filter(q=>(!F.disc.size||F.disc.has(q.disciplina))&&(!F.ano.size||F.ano.has(q.ano))&&(!F.apl.size||F.apl.has(q.aplicacao))
  &&(nivel<1||!tema||q.subtema===tema)&&(nivel<2||!sub||q.tema===sub)&&(nivel<3||!hab||q.habilidade===hab))}
function preencher(id,contagens,rotuloTodos,ordenar){const s=$(id),atual=s.value;
 const valores=[...contagens.keys()].sort(ordenar||((a,b)=>String(a).localeCompare(String(b),'pt')));
 s.innerHTML='';const o0=document.createElement('option');o0.value='';o0.textContent=rotuloTodos+' ('+valores.length+')';s.appendChild(o0);
 valores.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v+' ('+contagens.get(v)+')';s.appendChild(o)});
 s.value=contagens.has(atual)?atual:''}
function contar(questoes,extrair){const m=new Map();questoes.forEach(q=>extrair(q).forEach(v=>m.set(v,(m.get(v)||0)+1)));return m}
function cascata(){
 preencher('f-tema',contar(recorte(0),q=>[q.subtema]),'Todos os temas');
 preencher('f-sub',contar(recorte(1),q=>[q.tema]),'Todos os subtemas');
 preencher('f-hab',contar(recorte(2),q=>[q.habilidade]),'Todas as habilidades',(a,b)=>{const pa=parseInt(a.slice(1)),pb=parseInt(b.slice(1));return (isNaN(pa)?999:pa)-(isNaN(pb)?999:pb)});
 preencher('f-apoio',contar(recorte(3),q=>q.apoio.split('; ')),'Todos os apoios')}
['busca','f-tema','f-sub','f-hab','f-apoio'].forEach(id=>$(id).addEventListener('input',aplicar));
$('limpar').onclick=()=>{F.disc.clear();F.ano.clear();F.apl.clear();document.querySelectorAll('.chip.on').forEach(c=>c.classList.remove('on'));
 ['busca','f-tema','f-sub','f-hab','f-apoio'].forEach(id=>$(id).value='');aplicar()};
function aplicar(){cascata();const busca=norm($('busca').value.trim()),tema=$('f-tema').value,sub=$('f-sub').value,hab=$('f-hab').value,apoio=$('f-apoio').value;
 filtradas=Q.filter(q=>(!F.disc.size||F.disc.has(q.disciplina))&&(!F.ano.size||F.ano.has(q.ano))&&(!F.apl.size||F.apl.has(q.aplicacao))
  &&(!tema||q.subtema===tema)&&(!sub||q.tema===sub)&&(!hab||q.habilidade===hab)
  &&(!apoio||q.apoio.split('; ').includes(apoio))
  &&(!busca||norm(q.subtema+' '+q.tema+' '+q.resumo+' '+q.comando+' '+q.blocos.map(b=>b.texto).join(' ')).includes(busca)));
 limite=60;render()}
function render(){$('contagem').textContent=filtradas.length+' questão(ões)';
 $('lista').innerHTML=filtradas.slice(0,limite).map(q=>`<div class="card">
  <label><input type="checkbox" data-id="${q.id}" ${sel.has(q.id)?'checked':''}>
  <span><span class="meta">ENEM ${q.ano} · ${rotuloApl(q.aplicacao).toLowerCase()} · Q${q.numero}</span>
  <span class="tema" style="display:block" title="Subtema">${esc(q.tema)}</span>
  <span class="tag">${esc(q.disciplina)}</span><span class="tag" title="Tema">${esc(q.subtema)}</span><span class="tag">${esc(q.habilidade)}</span><span class="tag">${esc(q.apoio)}</span>${q.imagens.length?'<span class="tag">imagem</span>':''}
  </span></label>
  <div class="acoes"><button class="ver" data-ver="${q.id}">Ver questão</button></div></div>`).join('');
 $('mais').style.display=filtradas.length>limite?'':'none';
 document.querySelectorAll('#lista input').forEach(c=>c.onchange=()=>{c.checked?sel.add(c.dataset.id):sel.delete(c.dataset.id);renderSel()});
 document.querySelectorAll('[data-ver]').forEach(b=>b.onclick=()=>abrirPreview(b.dataset.ver))}
$('mais').onclick=()=>{limite+=60;render()};
$('sel-todos').onclick=()=>{filtradas.forEach(q=>sel.add(q.id));render();renderSel()};
$('sel-nenhum').onclick=()=>{filtradas.forEach(q=>sel.delete(q.id));render();renderSel()};
$('limpar-sel').onclick=()=>{sel.clear();selRed.clear();render();renderRed();renderSel()};
function questaoHTML(q,paraImprimir){const imgs=q.imagens.map(i=>`<img src="${IMAGENS[i.arquivo]||''}" alt="${esc(i.tipo)}">`).join('');
 const blocos=q.blocos.map(b=>{
   if(b.visual&&q.imagens.length) return paraImprimir?'':`<details><summary>${esc(b.titulo)} — descrição</summary><div class="bloco">${esc(b.texto)}</div></details>`;
   return `<div class="bloco">${esc(b.texto)}</div>`}).join('');
 const altVis=q.imagens.some(i=>i.tipo.includes('alternativas'));
 const alts=q.alternativas.map((a,i)=>`<div class="alt"><b>${'ABCDE'[i]})</b> ${esc(a)}</div>`).join('');
 return blocos+imgs+`<p><b>${esc(q.comando)}</b></p>`+(altVis&&paraImprimir?'':alts)}
// Preview completo ANTES de selecionar: abrir não marca o checkbox.
// Navega dentro dos resultados filtrados; fechar volta à mesma posição.
let prevIdx=-1, scrollSalvo=0;
function abrirPreview(id){prevIdx=filtradas.findIndex(q=>q.id===id);if(prevIdx<0)return;
 scrollSalvo=window.scrollY;$('modal').classList.add('aberto');document.body.style.overflow='hidden';renderPreview()}
function fecharPreview(){$('modal').classList.remove('aberto');document.body.style.overflow='';
 window.scrollTo(0,scrollSalvo);prevIdx=-1;redIdx=-1}
function renderPreview(){const q=filtradas[prevIdx];if(!q)return;
 $('modal-pos').textContent=(prevIdx+1)+' de '+filtradas.length+' nos resultados';
 $('modal-ant').disabled=prevIdx<=0;$('modal-prox').disabled=prevIdx>=filtradas.length-1;
 const meta=[['Origem','ENEM '+q.ano+' · '+rotuloApl(q.aplicacao).toLowerCase()+' · Q'+q.numero],
  ['Disciplina',q.disciplina],['Tema',q.subtema],['Subtema',q.tema],
  ['Habilidade',q.habilidade+(q.competencia?' · '+q.competencia:'')],['Apoio',q.apoio]];
 if(q.tri!==''&&q.tri!=null)meta.push(['Dificuldade (TRI b)',parseFloat(q.tri).toFixed(2).replace('.',',')]);
 if(q.anulada==='sim')meta.push(['Situação','anulada']);
 $('modal-corpo').innerHTML=`<h2 id="modal-titulo">ENEM ${q.ano} · Q${q.numero}</h2>`
  +'<div class="meta-grade">'+meta.map(m=>`<div><b>${esc(m[0])}</b>${esc(m[1])}</div>`).join('')+'</div>'
  +questaoHTML(q,false);
 $('modal-add').textContent=sel.has(q.id)?'Remover da lista':'Adicionar à minha lista';
 const g=$('modal-gabarito');g.className='gabarito-box';
 g.innerHTML=`<button class="sec" id="modal-revelar">Revelar gabarito</button> <span class="valor">Gabarito: ${esc(q.gabarito)}</span>`;
 $('modal-revelar').onclick=()=>g.classList.add('revelado');
 $('modal').scrollTop=0}
$('modal-fechar').onclick=fecharPreview;
$('modal').addEventListener('click',e=>{if(e.target.id==='modal')fecharPreview()});
$('modal-ant').onclick=()=>{if(redIdx>=0){if(redIdx>0){redIdx--;renderPreviewRed()}}else if(prevIdx>0){prevIdx--;renderPreview()}};
$('modal-prox').onclick=()=>{if(redIdx>=0){if(redIdx<redFiltradas.length-1){redIdx++;renderPreviewRed()}}else if(prevIdx<filtradas.length-1){prevIdx++;renderPreview()}};
$('modal-add').onclick=()=>{if(redIdx>=0){const r=redFiltradas[redIdx];if(!r)return;
 selRed.has(r.id)?selRed.delete(r.id):selRed.add(r.id);
 const c=document.querySelector(`#r-lista input[data-red="${r.id}"]`);if(c)c.checked=selRed.has(r.id);
 renderSel();renderPreviewRed();return}
 const q=filtradas[prevIdx];if(!q)return;
 sel.has(q.id)?sel.delete(q.id):sel.add(q.id);
 const c=document.querySelector(`#lista input[data-id="${q.id}"]`);if(c)c.checked=sel.has(q.id);
 renderSel();renderPreview()};
document.addEventListener('keydown',e=>{if(prevIdx<0&&redIdx<0)return;
 if(redIdx>=0){if(e.key==='Escape')fecharPreview();else if(e.key==='ArrowLeft'&&redIdx>0){redIdx--;renderPreviewRed()}else if(e.key==='ArrowRight'&&redIdx<redFiltradas.length-1){redIdx++;renderPreviewRed()}return}
 if(e.key==='Escape')fecharPreview();
 else if(e.key==='ArrowLeft'&&prevIdx>0){prevIdx--;renderPreview()}
 else if(e.key==='ArrowRight'&&prevIdx<filtradas.length-1){prevIdx++;renderPreview()}});
function renderSel(){const lista=Q.filter(q=>sel.has(q.id)),reds=REDACOES.filter(r=>selRed.has(r.id));
 $('n-sel').textContent=lista.length+reds.length;
 $('selecionadas').innerHTML=(lista.map((q,i)=>`<div class="sel-item"><span>${i+1}. ENEM ${q.ano} Q${q.numero} — ${esc(q.subtema)} · ${esc(q.tema)}</span><button data-rm="${q.id}" title="remover">×</button></div>`).join('')
 +reds.map((r,i)=>`<div class="sel-item"><span>R${i+1}. Redação ENEM ${r.ano} (${rotuloApl(r.aplicacao).toLowerCase()}) — ${esc(r.tema)}</span><button data-rmred="${r.id}" title="remover">×</button></div>`).join(''))
 ||'<div class="sub">Nenhuma questão selecionada ainda.</div>';
 document.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{sel.delete(b.dataset.rm);render();renderSel()});
 document.querySelectorAll('[data-rmred]').forEach(b=>b.onclick=()=>{selRed.delete(b.dataset.rmred);renderRed();renderSel()})}
$('imprimir').onclick=()=>{const lista=Q.filter(q=>sel.has(q.id)),reds=REDACOES.filter(r=>selRed.has(r.id));
 if(!lista.length&&!reds.length){alert('Selecione pelo menos uma questão ou redação.');return}
 const titulo=$('titulo').value.trim()||'Lista de questões';
 $('folha').innerHTML=`<h1>${esc(titulo)}</h1><div class="cab">Nome: ________________________________________&nbsp;&nbsp;Turma: __________&nbsp;&nbsp;Data: ____/____/________</div>`
  +lista.map((q,i)=>`<div class="q"><div class="origem">Questão ${i+1} · ENEM ${q.ano} (${rotuloApl(q.aplicacao).toLowerCase()}), Q${q.numero} · ${esc(q.disciplina)}</div>${questaoHTML(q,true)}</div>`).join('')
  +reds.map((r,i)=>`<div class="q" style="break-before:page"><div class="origem">Redação ${i+1} · ENEM ${r.ano} (${rotuloApl(r.aplicacao).toLowerCase()})</div><h2 style="text-align:center">${esc(r.tema)}</h2><div class="md">${mdHTML(r.comando)}</div><h3>Textos motivadores</h3><div class="md">${mdHTML(r.motivadores)}</div></div>`).join('')
  +(lista.length?`<div class="gabarito"><h1>Gabarito</h1><div class="cab">${esc(titulo)}</div><table><tr><th>Questão</th><th>Origem</th><th>Gabarito</th><th>Habilidade</th></tr>`
  +lista.map((q,i)=>`<tr><td>${i+1}</td><td>ENEM ${q.ano} Q${q.numero}</td><td><b>${esc(q.gabarito)}</b></td><td>${esc(q.habilidade)}</td></tr>`).join('')
  +`</table></div>`:'');
 window.print()};

/*DOCX-INICIO*/
// Exportação .docx editável gerada no navegador, offline e sem CDN:
// ZIP "stored" (sem compressão) montado em JS puro + XML do Word.
// gerarDocxBytes é puro (sem DOM) para poder ser testado em Node.
const xesc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const utf8=s=>new TextEncoder().encode(s);
const CRC_TAB=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(bytes){let c=0xFFFFFFFF;for(let i=0;i<bytes.length;i++)c=CRC_TAB[(c^bytes[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zipStore(arquivos){ // arquivos: [{nome, dados:Uint8Array}]
 const partes=[],central=[];let offset=0;
 const u16=v=>[v&255,(v>>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
 for(const a of arquivos){const nome=utf8(a.nome),crc=crc32(a.dados),tam=a.dados.length;
  const local=new Uint8Array([].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),
   u32(crc),u32(tam),u32(tam),u16(nome.length),u16(0)));
  partes.push(local,nome,a.dados);
  central.push(new Uint8Array([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),
   u32(crc),u32(tam),u32(tam),u16(nome.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset))),nome);
  offset+=local.length+nome.length+tam}
 const tamCentral=central.reduce((t,c)=>t+c.length,0);
 const fim=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(arquivos.length),u16(arquivos.length),
  u32(tamCentral),u32(offset),u16(0)));
 const tudo=new Uint8Array(offset+tamCentral+fim.length);let pos=0;
 for(const parte of partes.concat(central,[fim])){tudo.set(parte,pos);pos+=parte.length}
 return tudo}
function jpegTamanho(b){ // lê largura/altura do JPEG (segmentos SOF)
 let i=2;while(i+9<b.length){if(b[i]!==0xFF){i++;continue}
  const m=b[i+1],tam=(b[i+2]<<8)+b[i+3];
  if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC)
   return {largura:(b[i+7]<<8)+b[i+8],altura:(b[i+5]<<8)+b[i+6]};
  i+=2+tam}
 return null}
function runsXml(texto,o){o=o||{};let xml='';
 const rPr='<w:rPr>'+(o.bold?'<w:b/>':'')+(o.italic?'<w:i/>':'')
  +(o.tamanho?'<w:sz w:val="'+o.tamanho+'"/><w:szCs w:val="'+o.tamanho+'"/>':'')
  +(o.cor?'<w:color w:val="'+o.cor+'"/>':'')+'</w:rPr>';
 // **negrito** simples e quebras de linha preservadas
 String(texto??'').split('\n').forEach((linha,li)=>{
  if(li>0)xml+='<w:r>'+rPr+'<w:br/></w:r>';
  linha.split(/(\*\*[^*]+\*\*)/g).forEach(trecho=>{
   if(!trecho)return;
   const negrito=trecho.startsWith('**')&&trecho.endsWith('**');
   const t=negrito?trecho.slice(2,-2):trecho;
   const pr=negrito?rPr.replace('</w:rPr>','<w:b/></w:rPr>'):rPr;
   xml+='<w:r>'+pr+'<w:t xml:space="preserve">'+xesc(t)+'</w:t></w:r>'})});
 return xml}
function parXml(texto,o){o=o||{};
 const pPr='<w:pPr>'+(o.estilo?'<w:pStyle w:val="'+o.estilo+'"/>':'')
  +(o.alinhar?'<w:jc w:val="'+o.alinhar+'"/>':'')
  +'<w:spacing w:after="'+(o.depois??120)+'"'+(o.antes?' w:before="'+o.antes+'"':'')+' w:line="276" w:lineRule="auto"/>'
  +(o.recuo?'<w:ind w:left="'+o.recuo+'" w:hanging="'+(o.pendente||0)+'"/>':'')
  +(o.manterProximo?'<w:keepNext/>':'')+'</w:pPr>';
 return '<w:p>'+pPr+runsXml(texto,o)+'</w:p>'}
function tabelaXml(linhas,o){o=o||{};
 const bordas='<w:tblBorders>'+['top','left','bottom','right','insideH','insideV']
  .map(l=>'<w:'+l+' w:val="'+(o.borda||'single')+'" w:sz="6" w:space="0" w:color="999999"/>').join('')+'</w:tblBorders>';
 let xml='<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>'+bordas+'</w:tblPr>';
 linhas.forEach((linha,li)=>{
  xml+='<w:tr>'+linha.map(celula=>'<w:tc><w:tcPr>'
   +(o.sombrear&&li===0?'<w:shd w:val="clear" w:fill="E8EEDD"/>':'')
   +'<w:tcMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tcMar></w:tcPr>'
   +parXml(celula,{bold:!!(o.cabecalho&&li===0),tamanho:o.tamanho||20,depois:40,alinhar:o.alinharCelula})+'</w:tc>').join('')+'</w:tr>'});
 return xml+'</w:tbl>'+parXml('',{depois:80})}
function blocoXml(texto){ // texto de apoio; tabela markdown vira tabela editável
 const linhas=String(texto??'').split('\n');let xml='',buf=[];
 const despejar=()=>{if(buf.length){xml+=parXml(buf.join('\n'),{depois:100});buf=[]}};
 for(let i=0;i<linhas.length;i++){
  const ehTabela=linhas[i].trim().startsWith('|')&&i+1<linhas.length
   &&/^\|?[\s:|-]+\|?$/.test(linhas[i+1].trim())&&linhas[i+1].includes('-');
  if(ehTabela){despejar();const tab=[];
   const celulas=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
   tab.push(celulas(linhas[i]));i+=2;
   while(i<linhas.length&&linhas[i].trim().startsWith('|')){tab.push(celulas(linhas[i]));i++}
   i--;xml+=tabelaXml(tab,{cabecalho:true,sombrear:true});continue}
  buf.push(linhas[i])}
 despejar();return xml}
function imagemParXml(img,relId){
 // largura útil A4 com margens de 2 cm ≈ 17 cm; imagem até 14 cm de largura e 15 cm de altura
 const EMU_CM=360000;let cx=14*EMU_CM,cy=cx*0.62;
 if(img.largura&&img.altura){cy=cx*img.altura/img.largura;
  const maxCy=15*EMU_CM;if(cy>maxCy){cx*=maxCy/cy;cy=maxCy}}
 cx=Math.round(cx);cy=Math.round(cy);
 return '<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="140"/></w:pPr><w:r><w:drawing>'
  +'<wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0">'
  +'<wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+relId.replace(/\D/g,'')+'" name="'+xesc(img.arquivo)+'"/>'
  +'<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
  +'<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
  +'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
  +'<pic:nvPicPr><pic:cNvPr id="0" name="'+xesc(img.arquivo)+'"/><pic:cNvPicPr/></pic:nvPicPr>'
  +'<pic:blipFill><a:blip r:embed="'+relId+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
  +'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm>'
  +'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
  +'</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'}
async function gerarDocxBytes(lista,campos,buscarImagem){
 campos=campos||{};
 // 1) buscar imagens (uma vez por arquivo); falha vira descrição no texto
 const imagens=new Map();let falhas=0;
 for(const q of lista)for(const img of q.imagens){
  if(imagens.has(img.arquivo))continue;
  try{const dados=await buscarImagem(img.arquivo);
   if(!dados||!dados.length)throw new Error('vazio');
   const bytes=dados instanceof Uint8Array?dados:new Uint8Array(dados);
   const tam=jpegTamanho(bytes)||{};
   imagens.set(img.arquivo,{arquivo:img.arquivo,dados:bytes,largura:tam.largura,altura:tam.altura})}
  catch(e){imagens.set(img.arquivo,null);falhas++}}
 const rels=[];let nImg=0;
 for(const [arquivo,img] of imagens){if(!img)continue;nImg++;
  img.media='word/media/imagem'+nImg+'.jpg';img.relId='rId'+(10+nImg);
  rels.push('<Relationship Id="'+img.relId+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/imagem'+nImg+'.jpg"/>')}
 // 2) corpo do documento
 const linha=(rotulo,valor,risco)=>parXml(rotulo+': '+(String(valor||'').trim()||risco),{depois:60});
 let corpo='';
 corpo+=tabelaXml([['[timbre da escola]\n(apague esta caixa e cole aqui o timbre/logotipo da escola)']],
  {borda:'dashed',tamanho:20,alinharCelula:'center'});
 corpo+=linha('Escola',campos.escola,'________________________________________');
 corpo+=linha('Disciplina / turma',campos.disciplinaTurma,'__________________________');
 corpo+=linha('Professor(a)',campos.professor,'________________________________________');
 corpo+=linha('Data',campos.data,'____/____/________');
 corpo+=parXml('Nome: ________________________________________   Turma: __________   Nº: ______',{antes:160,depois:160});
 corpo+=parXml(String(campos.titulo||'').trim()||'________________________________________',
  {estilo:'Titulo',alinhar:'center',antes:120,depois:240});
 lista.forEach((q,i)=>{
  const origem='ENEM '+q.ano+' ('+rotuloApl(q.aplicacao).toLowerCase()+'), Q'+q.numero
   +' · '+q.disciplina+' · '+q.habilidade;
  corpo+=parXml('Questão '+(i+1),{estilo:'Questao',antes:280,depois:20,manterProximo:true});
  corpo+=parXml(origem,{tamanho:17,cor:'666666',depois:100,manterProximo:true});
  const imgsOk=q.imagens.map(img=>imagens.get(img.arquivo)).filter(Boolean);
  q.blocos.forEach(b=>{
   if(b.visual&&imgsOk.length)return; // imagem embutida substitui a descrição
   corpo+=blocoXml(b.texto)});
  q.imagens.forEach(img=>{const ok=imagens.get(img.arquivo);
   if(ok)corpo+=imagemParXml(ok,ok.relId)});
  corpo+=parXml(q.comando,{bold:true,antes:80,depois:120});
  const altVis=q.imagens.some(img=>img.tipo.includes('alternativas'))&&imgsOk.length;
  if(!altVis)q.alternativas.forEach((a,j)=>
   corpo+=parXml('ABCDE'[j]+') '+a,{recuo:420,pendente:420,depois:60}))});
 (campos.redacoes||[]).forEach((r,i)=>{
  corpo+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  corpo+=parXml('Redação '+(i+1)+' · ENEM '+r.ano+' ('+rotuloApl(r.aplicacao).toLowerCase()+')',{tamanho:17,cor:'666666',depois:60});
  corpo+=parXml(r.tema,{estilo:'Titulo',alinhar:'center',depois:200});
  corpo+=blocoXml(r.comando.replace(/^#{1,6} /gm,''));
  corpo+=parXml('Textos motivadores',{estilo:'Questao',antes:240,depois:120});
  corpo+=blocoXml(r.motivadores.replace(/^#{1,6} /gm,'').replace(/^> /gm,''))});
 if(lista.length){
 corpo+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
 corpo+=parXml('Gabarito',{estilo:'Titulo',alinhar:'center',depois:80});
 corpo+=parXml(String(campos.titulo||'').trim(),{alinhar:'center',tamanho:20,depois:200});
 corpo+=tabelaXml([['Questão','Origem','Gabarito','Habilidade']]
  .concat(lista.map((q,i)=>[String(i+1),'ENEM '+q.ano+' Q'+q.numero,q.gabarito,q.habilidade])),
  {cabecalho:true,sombrear:true,tamanho:20});}
 const documento='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
  +' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+corpo
  +'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>'
  +'<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="720" w:footer="720"/></w:sectPr>'
  +'</w:body></w:document>';
 const estilos='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
  +'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/>'
  +'<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:style>'
  +'<w:style w:type="paragraph" w:styleId="Titulo"><w:name w:val="Título"/><w:basedOn w:val="Normal"/>'
  +'<w:pPr><w:keepNext/></w:pPr><w:rPr><w:b/><w:sz w:val="34"/><w:szCs w:val="34"/></w:rPr></w:style>'
  +'<w:style w:type="paragraph" w:styleId="Questao"><w:name w:val="Questão"/><w:basedOn w:val="Normal"/>'
  +'<w:pPr><w:keepNext/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>'
  +'</w:styles>';
 const tipos='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
  +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
  +'<Default Extension="xml" ContentType="application/xml"/>'
  +'<Default Extension="jpg" ContentType="image/jpeg"/>'
  +'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
  +'<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
  +'<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
  +'</Types>';
 const relsRaiz='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
  +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
  +'</Relationships>';
 const relsDoc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
  +rels.join('')+'</Relationships>';
 const core='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"'
  +' xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'
  +xesc(String(campos.titulo||'Lista de questões').trim()||'Lista de questões')
  +'</dc:title><dc:creator>Humanas em Questões</dc:creator></cp:coreProperties>';
 const arquivos=[
  {nome:'[Content_Types].xml',dados:utf8(tipos)},
  {nome:'_rels/.rels',dados:utf8(relsRaiz)},
  {nome:'docProps/core.xml',dados:utf8(core)},
  {nome:'word/document.xml',dados:utf8(documento)},
  {nome:'word/styles.xml',dados:utf8(estilos)},
  {nome:'word/_rels/document.xml.rels',dados:utf8(relsDoc)}];
 for(const img of imagens.values())if(img)arquivos.push({nome:img.media,dados:img.dados});
 return {bytes:zipStore(arquivos),falhasImagem:falhas}}
/*DOCX-FIM*/
$('baixar-docx').onclick=async()=>{const lista=Q.filter(q=>sel.has(q.id));
 if(!lista.length&&!selRed.size){alert('Selecione pelo menos uma questão ou redação.');return}
 const btn=$('baixar-docx'),rotulo=btn.textContent;btn.disabled=true;btn.textContent='Gerando documento…';
 try{
  const campos={titulo:$('titulo').value,escola:$('doc-escola').value,
   disciplinaTurma:$('doc-disc-turma').value,professor:$('doc-professor').value,data:$('doc-data').value};
  campos.redacoes=REDACOES.filter(r=>selRed.has(r.id));
  const {bytes,falhasImagem}=await gerarDocxBytes(lista,campos,async arquivo=>{
   const uri=IMAGENS[arquivo];
   if(!uri)throw new Error('imagem não encontrada: '+arquivo);
   const bin=atob(uri.split(',')[1]), dados=new Uint8Array(bin.length);
   for(let i=0;i<bin.length;i++)dados[i]=bin.charCodeAt(i);
   return dados});
  const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  const nome=(norm(campos.titulo).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'lista-de-questoes')+'.docx';
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  if(falhasImagem)alert('Documento gerado. Atenção: '+falhasImagem+' imagem(ns) não puderam ser embutidas '
   +'no lugar delas entrou a descrição do recurso visual. '
   +'Recarregue a página e tente de novo.')}
 catch(e){alert('Não consegui gerar o documento: '+e.message)}
 finally{btn.disabled=false;btn.textContent=rotulo}};

// ---- Redações: aba própria, sem misturar com o banco de questões ----
const selRed=new Set(), FR={ano:new Set(),apl:new Set()};
let redFiltradas=REDACOES, redIdx=-1;
function mdHTML(md){const linhas=String(md).split('\n');let html='',buf=[];
 const inline=t=>esc(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>');
 const despejar=()=>{if(buf.length){html+='<p>'+buf.map(inline).join('<br>')+'</p>';buf=[]}};
 for(let i=0;i<linhas.length;i++){const l=linhas[i];
  if(l.trim().startsWith('|')&&i+1<linhas.length&&/^\|?[\s:|-]+\|?$/.test(linhas[i+1].trim())&&linhas[i+1].includes('-')){
   despejar();const cel=x=>x.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
   html+='<table><tr>'+cel(l).map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr>';i+=2;
   while(i<linhas.length&&linhas[i].trim().startsWith('|')){html+='<tr>'+cel(linhas[i]).map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>';i++}
   i--;html+='</table>';continue}
  if(/^#{1,6} /.test(l)){despejar();html+='<h3>'+inline(l.replace(/^#{1,6} /,''))+'</h3>';continue}
  if(l.startsWith('> ')){despejar();html+='<blockquote>'+inline(l.slice(2))+'</blockquote>';continue}
  if(!l.trim()){despejar();continue}
  buf.push(l)}
 despejar();return html}
function chipsRed(el,valores,chave,rotulo){const c=$(el);valores.forEach(v=>{const b=document.createElement('button');b.className='chip';b.textContent=rotulo?rotulo(v):v;
 b.onclick=()=>{FR[chave].has(v)?FR[chave].delete(v):FR[chave].add(v);b.classList.toggle('on');aplicarRed()};c.appendChild(b)})}
chipsRed('r-ano',[...new Set(REDACOES.map(r=>r.ano))],'ano');
chipsRed('r-apl',['regular','reaplicacao/PPL','2a-aplicacao','3a-aplicacao'],'apl',rotuloApl);
$('r-busca').addEventListener('input',aplicarRed);
$('r-limpar').onclick=()=>{FR.ano.clear();FR.apl.clear();document.querySelectorAll('#redacoes .chip.on').forEach(c=>c.classList.remove('on'));$('r-busca').value='';aplicarRed()};
function aplicarRed(){const busca=norm($('r-busca').value.trim());
 redFiltradas=REDACOES.filter(r=>(!FR.ano.size||FR.ano.has(r.ano))&&(!FR.apl.size||FR.apl.has(r.aplicacao))
  &&(!busca||norm(r.tema+' '+r.comando+' '+r.motivadores).includes(busca)));renderRed()}
function renderRed(){$('r-contagem').textContent=redFiltradas.length+' proposta(s) de redação';
 $('r-lista').innerHTML=redFiltradas.map(r=>`<div class="card">
  <label><input type="checkbox" data-red="${r.id}" ${selRed.has(r.id)?'checked':''}>
  <span><span class="meta">ENEM ${r.ano} · ${rotuloApl(r.aplicacao).toLowerCase()}</span>
  <span class="tema" style="display:block">${esc(r.tema)}</span></span></label>
  <div class="acoes"><button class="ver" data-verred="${r.id}">Ver proposta</button></div></div>`).join('');
 document.querySelectorAll('#r-lista input').forEach(c=>c.onchange=()=>{c.checked?selRed.add(c.dataset.red):selRed.delete(c.dataset.red);renderSel()});
 document.querySelectorAll('[data-verred]').forEach(b=>b.onclick=()=>abrirPreviewRed(b.dataset.verred))}
function abrirPreviewRed(id){redIdx=redFiltradas.findIndex(r=>r.id===id);if(redIdx<0)return;
 scrollSalvo=window.scrollY;$('modal').classList.add('aberto');document.body.style.overflow='hidden';renderPreviewRed()}
function renderPreviewRed(){const r=redFiltradas[redIdx];if(!r)return;
 $('modal-pos').textContent=(redIdx+1)+' de '+redFiltradas.length+' nas propostas';
 $('modal-ant').disabled=redIdx<=0;$('modal-prox').disabled=redIdx>=redFiltradas.length-1;
 $('modal-corpo').innerHTML=`<h2 id="modal-titulo">Redação · ENEM ${r.ano}</h2>`
  +'<div class="meta-grade"><div><b>Aplicação</b>'+esc(rotuloApl(r.aplicacao))+'</div><div><b>Tema</b>'+esc(r.tema)+'</div></div>'
  +'<div class="md">'+mdHTML(r.comando)+'</div><h3 style="color:var(--claro)">Textos motivadores</h3><div class="md">'+mdHTML(r.motivadores)+'</div>';
 $('modal-add').textContent=selRed.has(r.id)?'Remover da lista':'Adicionar à minha lista';
 $('modal-gabarito').innerHTML='';$('modal').scrollTop=0}
$('aba-questoes').onclick=()=>{$('questoes').style.display='';$('redacoes').style.display='none';
 $('aba-questoes').classList.add('on');$('aba-redacoes').classList.remove('on')};
$('aba-redacoes').onclick=()=>{$('questoes').style.display='none';$('redacoes').style.display='block';
 $('aba-redacoes').classList.add('on');$('aba-questoes').classList.remove('on')};

aplicar();aplicarRed();renderSel();
