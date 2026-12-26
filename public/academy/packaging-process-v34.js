/* V34 process atlas. Read-only public teaching material; production counts require verified film records. */
(() => {
  'use strict';
  const D=window.MACGYVER_PACKAGING_PROCESS_ROADMAP;
  if(!D?.items?.length)return;
  const $=id=>document.getElementById(id);
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  const params=new URLSearchParams(location.search);
  let saved='';try{saved=localStorage.getItem('mg-packaging-process-lang')||'';}catch{}
  const state={lang:params.get('lang')==='en'?'en':params.get('lang')==='zh-TW'?'zh-TW':saved==='en'?'en':saved==='zh-TW'?'zh-TW':String(navigator.language||'').startsWith('zh')?'zh-TW':'en',branch:params.get('branch')||'all',type:params.get('type')||'all',query:params.get('q')||''};
  const branches=new Map(D.branches.map(b=>[b.id,b])),items=new Map(D.items.map(i=>[i.id,i])),sources=new Map(D.sources.map(s=>[s.id,s]));
  if(state.branch!=='all'&&!branches.has(state.branch))state.branch='all';
  if(state.type!=='all'&&!Object.hasOwn(D.activityTypes,state.type))state.type='all';
  const openIds=new Set();
  const releaseZip=u=>typeof u==='string'&&/^https:\/\/github\.com\/kuonanhong\/macgyver-academy\/releases\/download\/packaging-process-v35\/[A-Za-z0-9_.-]+\.zip$/.test(u);
  const filmReady=i=>/^[CIFHBV](?:0[1-9]|1[0-9]|20)$/.test(i.id)&&i.videoStatus==='produced'&&i.filmVerification?.status==='PASS'&&i.filmVerification.durationSeconds===300&&/^[a-f0-9]{64}$/.test(i.filmVerification.sha256||'')&&((i.id==='C01'&&i.videoUrl==='assets/packaging-process-v34/C01/C01.mp4'&&i.playerUrl==='packaging-process-film-v34.html')||(i.filmVerification.hostVerification?.status==='PUBLIC_VERIFIED'&&i.videoUrl==='https://github.com/kuonanhong/macgyver-academy/releases/download/packaging-process-v35/'+i.id+'.mp4'&&i.playerUrl==='packaging-film-v35.html?film='+i.id));
  const filmUrl=i=>{const u=new URL(i.playerUrl,location.href);u.searchParams.set('lang',state.lang);return u.href;};
  const completed=D.items.filter(filmReady).length;
  const copy={
    'zh-TW':{
      overviews:'六部概念總覽',academy:'回到學院',language:'語言',headline:'先看路線，\n再拆解每一道工序。',lede:'從晶粒設計，到接合、散熱與驗證。沿著六條教學路線，理解每一步改變了什麼、留下什麼證據。',explore:'探索 120 項活動',watchOverviews:'播放六部五分鐘概念總覽',production:'製作進度',cards:'項中英工序卡',films:'項已有影片',planned:'每項規劃五分鐘；目前是路線圖與內容摘要。既有六部影片是概念總覽，不能算作這 120 部工序影片。',flightPlan:'技術路線 · FLIGHT PLAN',mapTitle:'共同準備，選擇架構，再完成驗證。',showAll:'顯示全部 120 項',mapNote:'中間四條是可選架構；不應把所有分支接成同批產品的一條製造線。',mapLegend:'教學依賴路線，並非廠商的實際製程旅程卡',catalogue:'工序目錄 · PROCESS CATALOGUE',allProcesses:'全部工序與工程活動',download:'下載完整中英索引',searchLabel:'搜尋工序',searchPlaceholder:'搜尋 RDL、底填、失效或檢測…',typeLabel:'活動類型',allTypes:'全部類型',clear:'清除篩選',expandHint:'展開查看輸入、操作、產出與證據',empty:'沒有符合條件的工序，請調整關鍵字或清除篩選。',allSources:'38 個公開一手來源與使用範圍',evidencePolicy:'官方資料支持技術概念、能力與量測方法；課程順序、輸入輸出與失效討論是教學綜合設計，並非任何廠商的精確 SOP。',scope:'68 項製造操作 · 22 項設計活動 · 30 項檢驗／測試。可靠度試驗使用不同樣本分組，失效分析依症狀觸發。',parameters:'實際製造需依產品與供應商核准條件執行；此索引不提供通用製程配方或允收界線。',backToFilm:'回到先進封裝概念導覽',activity:'20 項活動',common:'共同準備',choice:'擇一架構',finish:'依條件驗證',pending:'影片待製作',ready:'五語影片已完成',fullLesson:'完整長片',longPending:'完整長片製作中',watchProcess:'播放此工序 · 05:00',readyLength:'05:00 · 五語旁白與逐句雙語字幕',available:n=>`已完成 ${n} 部五分鐘工序影片，其餘仍在製作。每張卡可閱讀中英內容；六部概念總覽另列，不計入 120 部工序影片。`,plannedLength:'規劃 05:00 · 逐工序影片尚未製作',input:'輸入 / INPUT',operation:'操作 / OPERATION',output:'產出 / OUTPUT',qualityEvidence:'檢測證據 / EVIDENCE',failureMode:'失效模式 / FAILURE',prerequisites:'前置學習與路線關係',none:'起點，無前置工序',anyOf:'架構／條件擇一：',allOf:'需先理解：',sources:'公開一手資料',overview:'觀看此分支概念總覽',chipletOverview:'小晶片互連概念總覽',loop:'依設計層數重複：',cohort:'獨立樣本分組；與其他可靠度試驗平行',failure:'由失效觸發，並非每件產品的例行站',matrix:'依產品資格試驗矩陣匯整證據',condition:'按前段架構選擇接續關係',filtered:(n)=>`顯示 ${n} / 120 項活動`,notesLabel:'適用範圍',sourceChecked:'查核日期',share:'連結到這項工序'
    },
    en:{
      overviews:'Six overview films',academy:'Academy',language:'Language',headline:'Read the route.\nUnderstand every operation.',lede:'From die planning to bonding, cooling and validation. Follow six teaching routes to see what each activity changes—and what evidence it leaves.',explore:'Explore 120 activities',watchOverviews:'Watch six five-minute overviews',production:'PRODUCTION STATUS',cards:'bilingual process cards',films:'processes with videos',planned:'Each film is planned for five minutes. This is currently a roadmap and content summary. The six existing overview films do not count as these 120 process films.',flightPlan:'PROJECT FLIGHT PLAN',mapTitle:'Prepare together. Choose a route. Validate the result.',showAll:'Show all 120 activities',mapNote:'The four middle routes are architecture choices. They are not one mandatory manufacturing sequence for a single product.',mapLegend:'Learning dependencies, not a supplier’s executable lot traveler',catalogue:'PROCESS CATALOGUE',allProcesses:'All processes and engineering activities',download:'Download the bilingual index',searchLabel:'Search processes',searchPlaceholder:'Search RDL, underfill, failures or evidence…',typeLabel:'Activity type',allTypes:'All activity types',clear:'Clear filters',expandHint:'Expand for inputs, operations, outputs and evidence',empty:'No matching activity. Adjust the query or clear the filters.',allSources:'38 public primary sources and their scope',evidencePolicy:'Official sources support concepts, capabilities and measurement methods. Teaching order, inputs/outputs and failure discussions are synthesized educational design, not a supplier’s exact SOP.',scope:'68 manufacturing operations · 22 design activities · 30 inspection/test activities. Reliability tests use separate cohorts; failure analysis is symptom-triggered.',parameters:'Actual production requires product- and supplier-qualified conditions. This index provides no universal process recipes or acceptance limits.',backToFilm:'Return to the packaging overview films',activity:'20 activities',common:'SHARED PREPARATION',choice:'ARCHITECTURE CHOICE',finish:'CONDITIONAL VALIDATION',pending:'Film not produced',ready:'Five-language film ready',fullLesson:'Full lesson',longPending:'Full lesson in production',watchProcess:'Watch this process · 05:00',readyLength:'05:00 · Five narration tracks and speech-aligned bilingual captions',available:n=>`${n} five-minute process ${n===1?'film is':'films are'} complete; the remaining films are in production. Every card contains bilingual content. The six overview films are listed separately and do not count toward the 120 process films.`,plannedLength:'Planned 05:00 · Process film not yet produced',input:'INPUT / 輸入',operation:'OPERATION / 操作',output:'OUTPUT / 產出',qualityEvidence:'EVIDENCE / 檢測證據',failureMode:'FAILURE / 失效模式',prerequisites:'Learning prerequisites and route relationships',none:'Starting activity; no prerequisites',anyOf:'One architecture / condition:',allOf:'Understand first:',sources:'Public primary sources',overview:'Watch this branch overview',chipletOverview:'Chiplet interconnect overview',loop:'Repeat only for designed layers:',cohort:'Separate cohort; parallel with other qualification tests',failure:'Failure-triggered, not a routine station for every product',matrix:'Combine evidence selected by the qualification matrix',condition:'Select the join according to the upstream architecture',filtered:(n)=>`Showing ${n} / 120 activities`,notesLabel:'Applicability',sourceChecked:'Checked',share:'Link to this activity'
    }
  };
  const tr=key=>copy[state.lang][key];
  const local=(obj,lang=state.lang)=>obj?.[lang]||obj?.en||'';
  const alternate=()=>state.lang==='en'?'zh-TW':'en';
  const sourceUrl=s=>{try{const u=new URL(s.url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
  function syncUrl(){const u=new URL(location.href);u.searchParams.set('lang',state.lang);if(state.branch==='all')u.searchParams.delete('branch');else u.searchParams.set('branch',state.branch);if(state.type==='all')u.searchParams.delete('type');else u.searchParams.set('type',state.type);if(state.query.trim())u.searchParams.set('q',state.query.trim());else u.searchParams.delete('q');history.replaceState(null,'',u);}
  function bilingual(parent,obj,cls=''){parent.append(make('p',cls,local(obj)),make('p','secondary',local(obj,alternate())));}
  function resultItems(){const q=state.query.trim().toLocaleLowerCase();return D.items.filter(i=>(state.branch==='all'||i.branchId===state.branch)&&(state.type==='all'||i.activityType===state.type)&&(!q||[i.id,i.branchId,...['title','summary','input','operation','output','qualityEvidence','failureMode'].flatMap(k=>Object.values(i[k]))].join(' ').toLocaleLowerCase().includes(q)));}
  function setBranch(id,scroll=true){state.branch=id;render();if(scroll)$('processes').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  function routeButton(branch){const b=make('button','route-button'+(branch.role.startsWith('shared')?' shared':''));b.type='button';b.dataset.branch=branch.id;b.setAttribute('aria-pressed',String(state.branch===branch.id));b.append(make('small','',branch.prefix+'01–'+branch.prefix+'20 · '+tr(branch.role==='common'?'common':branch.role==='alternative'?'choice':'finish')),make('strong','',local(branch.title)),make('span','',tr('activity')));b.onclick=()=>setBranch(branch.id);return b;}
  function renderMap(){const alternatives=make('div','route-alternatives');for(const b of D.branches.filter(b=>b.role==='alternative'))alternatives.append(routeButton(b));$('route-map').replaceChildren(routeButton(branches.get('common')),alternatives,routeButton(branches.get('finish-test')));$('show-all').setAttribute('aria-pressed',String(state.branch==='all'));}
  function navigateItem(id){const item=items.get(id);if(!item)return;state.branch=item.branchId;state.type='all';state.query='';openIds.add(id);const u=new URL(location.href);u.hash='process-'+id;history.replaceState(null,'',u);render();const target=$('process-'+id);target?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});target?.querySelector('summary')?.focus({preventScroll:true});}
  function prereqButton(id){const b=make('button','prereq',id);b.type='button';b.title=local(items.get(id)?.title);b.onclick=()=>navigateItem(id);return b;}
  function overviewLink(id,label){const a=make('a','overview-link',label);a.href='packaging-tour-v33.html?tour='+encodeURIComponent(id)+'&lang='+encodeURIComponent(state.lang);return a;}
  // Verified YouTube process pairs
  function hasPair(i){
    const valid=(item,seconds)=>item?.status==='verified'&&item.youtubeStatus==='verified'&&
      item.publicationStatus==='published'&&item.durationSeconds===seconds&&
      /^[A-Za-z0-9_-]{11}$/.test(item.youtubeId||'')&&/^[a-f0-9]{64}$/.test(item.sha256||'');
    if(i.id==='C09'&&i.releaseTour?.status==='verified'&&i.releaseTour.releaseUrl==='https://github.com/kuonanhong/macgyver-academy/releases/download/packaging-process-v35/C09.mp4')
      return !filmReady(i)&&valid(i.longLesson,900)&&!i.youtubeTour;
    return !filmReady(i)&&valid(i.youtubeTour,300)&&valid(i.longLesson,900)&&
      i.youtubeTour.youtubeId!==i.longLesson.youtubeId;
  }
  // Verified atlas-52 pairs retain the matching Release MP4.
  function pairDownload(i){
    return !!i.youtubeTour&&hasReleaseTour({...i,youtubeTour:null})&&
      i.youtubeTour.sha256===i.releaseTour.sha256&&i.youtubeTour.bytes===i.releaseTour.bytes;
  }
  function atlasMenu(entries){
    const en=state.lang==='en';
    const label=make('label','release-picker',en?'Open a video lesson':'開啟影片課程');
    const select=make('select','release-select');
    const first=make('option','',(en?'Choose a process':'選擇工序')+' ('+entries.length+')');
    first.value='';
    select.append(first);
    for(const i of entries){
      const format=hasPair(i)?(pairDownload(i)?'YouTube + MP4':'YouTube'):'MP4';
      const option=make('option','',i.id+' · '+local(i.title)+' · '+format);
      option.value=i.id;
      select.append(option);
    }
    select.addEventListener('change',()=>{if(select.value)navigateItem(select.value);});
    label.append(select);
    return label;
  }
  function appendPair(actions,i){
    const en=state.lang==='en';
    const link=(item,label)=>{
      const a=make('a','overview-link film-link pair-movie',(item.releaseUrl?'MP4 · ':'YouTube · ')+label);
      const cover=make('img','pair-cover');
      cover.alt='';
      cover.loading='lazy';cover.decoding='async';
      cover.width=1672;cover.height=941;
      cover.src='assets/packaging-films-v35/covers/'+i.id+(item.durationSeconds===900?'-long':'')+'.jpg';
      a.append(cover);
      a.href=item.releaseUrl||'https://www.youtube.com/watch?v='+item.youtubeId;
      a.rel='noopener noreferrer';
      a.target='_blank';
      a.setAttribute('aria-label',i.id+' · '+a.textContent);
      return a;
    };
    const format=i.id!=='C09'
      ?(en?'Silent animation with Traditional Chinese and English on screen.':'無旁白動畫，畫面內含繁體中文與英文解說。')
      :(en?'Narrated animation. Check YouTube settings for available languages.':'有旁白的動畫，可用語言請見 YouTube 播放設定。');
    const group=make('div','lesson-pair');
    group.append(link(i.youtubeTour||i.releaseTour,en?'5-minute tour':'5 分鐘導覽'),
      link(i.longLesson,en?'15-minute lesson':'15 分鐘詳解'));
    const badge=make('a','overview-link',en?'Download 5 min · MP4':'下載 5 分鐘短片 · MP4');
    badge.href=pairDownload(i)?i.releaseTour.releaseUrl:'https://github.com/kuonanhong/macgyver-academy/releases/download/packaging-process-v35/'+
      (i.id==='C09'?'C09.mp4':'C10-tour-zh-en.mp4');
    badge.rel='noopener noreferrer';
    badge.setAttribute('aria-label',i.id+' · '+badge.textContent);
    actions.append(group,make('span','video-status',format));
    if(i.id==='C10'||pairDownload(i))actions.append(badge);
  }
  // Verified standalone GitHub Release tours, C11–C20 and I01–I20
  function hasReleaseTour(i){
    const r=i.releaseTour;
    return /^(?:C(?:1[1-9]|20)|I(?:0[1-9]|1[0-9]|20))$/.test(i.id)&&!filmReady(i)&&!i.youtubeTour&&
      r?.status==='verified'&&r.publicationStatus==='published'&&r.durationSeconds===300&&
      /^[a-f0-9]{64}$/.test(r.sha256||'')&&Number.isSafeInteger(r.bytes)&&r.bytes>0&&
      r.audioLanguages?.length===0&&r.burnedLanguages?.join(',')==='zh-TW,en'&&
      r.releaseUrl==='https://github.com/kuonanhong/macgyver-academy/releases/download/packaging-process-v35/'+i.id+'-tour-zh-en.mp4';
  }
  function releaseLink(i){
    const en=state.lang==='en',r=i.releaseTour;
    const a=make('a','overview-link film-link release-tour');
    a.href=r.releaseUrl;
    a.target='_blank';
    a.rel='noopener noreferrer';
    const cover=make('img','release-cover');
    cover.alt='';
    cover.loading='lazy';
    cover.decoding='async';
    cover.width=1280;
    cover.height=720;
    cover.src='assets/packaging-films-v35/covers/'+i.id+'.jpg';
    const info=make('span','release-info');
    const name=en?'Download 5-minute tour':'下載 5 分鐘導覽';
    const size=(r.bytes/1000000).toFixed(1)+' MB';
    a.setAttribute('aria-label',i.id+' · '+local(i.title)+' · '+name+' · MP4 · '+size);
    info.append(make('strong','',name),make('span','','GitHub Release · MP4 · '+size),
      make('small','',en?'Traditional Chinese and English on screen. No narration.':'繁體中文與英文畫面解說，無旁白。'));
    a.append(cover,info);
    return a;
  }
  function tourMenu(tours){
    const en=state.lang==='en';
    const label=make('label','release-picker',en?'5-minute MP4 downloads':'5 分鐘 MP4 下載');
    const select=make('select','release-select');
    const first=make('option','',(en?'Choose a tour':'選擇導覽')+' ('+tours.length+')');
    first.value='';
    select.append(first);
    for(const i of tours){
      const option=make('option','',i.id+' · '+local(i.title));
      option.value=i.id;
      select.append(option);
    }
    select.addEventListener('change',()=>{if(select.value)navigateItem(select.value);});
    label.append(select);
    return label;
  }
  function showPairs(note){
    const extra=D.items.filter(hasPair),tours=D.items.filter(hasReleaseTour);
    const count=completed+extra.length+tours.length;
    const en=state.lang==='en';
    $('completed-count').textContent=count+' / '+D.items.length;
    const text=en?completed+' in the Academy player, '+extra.length+' with YouTube lessons and '+tours.length+' more with bilingual MP4 downloads.'
      :'學院播放器提供 '+completed+' 項，另有 '+extra.length+' 項連結 YouTube 詳解、'+tours.length+' 項可下載中英導覽。';
    const links=make('span','process-links');
    for(const i of extra.filter(i=>i.id==='C09'||i.id==='C10')){
      const a=make('a','overview-link',i.id+(i.releaseTour?' · MP4 + YouTube':' · YouTube'));
      a.href='#process-'+i.id;
      a.title=local(i.title);
      a.onclick=e=>{e.preventDefault();navigateItem(i.id);};
      links.append(a);
    }
    note.replaceChildren(document.createTextNode(text),links);const menu=D.items.filter(i=>hasReleaseTour(i)||(hasPair(i)&&i.id!=='C09'&&i.id!=='C10'));if(menu.length)note.append(atlasMenu(menu));
  }
  function processCard(i){
    const pair=hasPair(i),tour=hasReleaseTour(i);
    const card=make('details','process');card.id='process-'+i.id;card.dataset.process=i.id;card.open=openIds.has(i.id);
    card.addEventListener('toggle',()=>{if(card.open)openIds.add(i.id);else openIds.delete(i.id);});
    const summary=make('summary');const title=make('span','process-title');title.append(make('strong','',local(i.title)),make('small','',local(i.title,alternate())));if(tour||pair)title.append(make('span','release-label',tour?'MP4 · 05:00':i.releaseTour?'YouTube + MP4':'YouTube'));summary.append(make('span','process-id',i.id),title,make('span','type-badge '+i.activityType,local(D.activityTypes[i.activityType])),make('span','pending'+(filmReady(i)||pair||tour?' ready':''),tour?'MP4 · 05:00':pair?(i.releaseTour?'MP4 + YouTube':'YouTube'):tr(filmReady(i)?'ready':'pending')));card.append(summary);
    const body=make('div','process-body');if(tour)body.append(releaseLink(i));if(pair&&i.id!=='C09'&&i.id!=='C10'){const media=make('div','process-links');appendPair(media,i);media.style.marginBottom='18px';body.append(media);}bilingual(body,i.summary,'process-summary');const grid=make('div','detail-grid');
    for(const key of ['input','operation','output','qualityEvidence','failureMode']){const section=make('section','detail'+(key==='failureMode'?' wide':''));section.append(make('h4','',tr(key)));bilingual(section,i[key]);grid.append(section);}body.append(grid);
    const note=make('div','process-note');note.append(make('strong','',tr('notesLabel')+' · '+local(D.activityTypes[i.activityType])));bilingual(note,i.applicability);if(i.handoffNote)bilingual(note,i.handoffNote);body.append(note);
    const meta=make('div','process-meta'),prereq=make('section');prereq.append(make('p','meta-label',tr('prerequisites')));
    if(i.prerequisiteIds.length){const row=make('div','prereqs');row.append(make('span','relation',tr('allOf')),...i.prerequisiteIds.map(prereqButton));prereq.append(row);}
    if(i.prerequisiteAnyOf.length){const row=make('div','prereqs');row.style.marginTop='9px';row.append(make('span','relation',tr('anyOf')),...i.prerequisiteAnyOf.map(prereqButton));prereq.append(row);}
    if(!i.prerequisiteIds.length&&!i.prerequisiteAnyOf.length)prereq.append(make('p','relation',tr('none')));
    const relations={parallel_qualification_cohort:'cohort',failure_triggered:'failure',qualification_matrix_gate:'matrix',architecture_conditioned_join:'condition'};
    if(relations[i.flowRelation])prereq.append(make('p','relation',tr(relations[i.flowRelation])));
    if(i.repeatLoop){const repeat=make('div','prereqs');repeat.append(make('span','relation',tr('loop')),...i.repeatLoop.itemIds.map(prereqButton));prereq.append(repeat);bilingual(prereq,i.repeatLoop.condition,'relation');}
    meta.append(prereq);
    const cited=make('section');cited.append(make('p','meta-label',tr('sources')));const links=make('div','process-sources');for(const id of i.sourceIds){const s=sources.get(id),url=sourceUrl(s);if(!url)continue;const a=make('a','',s.publisher+' · '+s.title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}cited.append(links);meta.append(cited);
    const actions=make('div','process-links');actions.append(overviewLink(i.overviewTourId,tr('overview')));if(i.branchId==='bridge-chiplet')actions.append(overviewLink('chiplet',tr('chipletOverview')));const share=make('a','download',tr('share'));const shareUrl=new URL(location.href);shareUrl.search='?lang='+state.lang+'&branch='+encodeURIComponent(i.branchId);shareUrl.hash='process-'+i.id;share.href=shareUrl.href;share.onclick=e=>{e.preventDefault();navigateItem(i.id);};if(filmReady(i)){const film=make('a','overview-link film-link',tr('watchProcess'));film.href=filmUrl(i);actions.append(film);}if(pair){if(i.id==='C09'||i.id==='C10')appendPair(actions,i);actions.append(share);}else if(tour)actions.append(share);else actions.append(share,make('span','video-status',tr(filmReady(i)?'readyLength':'plannedLength')));if(!pair&&i.longLesson){if(i.longLesson?.status==='verified'&&/^[A-Za-z0-9_-]{11}$/.test(i.longLesson.youtubeId||'')){const long=make('a','overview-link',tr('fullLesson'));long.href='https://www.youtube.com/watch?v='+i.longLesson.youtubeId;long.target='_blank';long.rel='noopener noreferrer';actions.append(long);}else if(i.longLesson.bundleStatus==='PUBLIC_VERIFIED'&&releaseZip(i.longLesson.bundleUrl)){const link=make('a','overview-link',state.lang==='en'?'Download completed 15-minute lesson ZIP':'下載已完成的15分鐘長片 ZIP');link.href=i.longLesson.bundleUrl;link.target='_blank';link.rel='noopener noreferrer';actions.append(link,make('span','video-status long-status',state.lang==='en'?'YouTube publication awaits quota renewal.':'YouTube 發布待額度解除。'));}else actions.append(make('span','video-status long-status',i.longLesson.status==='local_verified'?(state.lang==='en'?'15-minute lesson verified locally; publication pending.':'15分鐘長片本機驗證完成，尚待公開。'):tr('longPending')));}meta.append(actions);body.append(meta);card.append(body);return card;
  }
  function renderCatalogue(){
    const filtered=resultItems();$('results-count').textContent=tr('filtered')(filtered.length);$('empty').hidden=filtered.length>0;
    $('catalogue-title').textContent=state.branch==='all'?tr('allProcesses'):local(branches.get(state.branch).title);
    const sections=[];for(const b of D.branches){const subset=filtered.filter(i=>i.branchId===b.id);if(!subset.length)continue;const section=make('section','branch-section');section.dataset.branch=b.id;const h=make('div','branch-heading');h.append(make('span','',b.prefix+'01–'+b.prefix+'20'),make('h3','',local(b.title)));section.append(h,make('p','branch-notes',local(b.notes)));subset.forEach(i=>section.append(processCard(i)));sections.push(section);}$('catalogue-list').replaceChildren(...sections);
  }
  function renderSources(){const list=[];for(const s of D.sources){const li=make('li'),a=make('a','',s.publisher+' · '+s.title);a.href=sourceUrl(s);a.target='_blank';a.rel='noopener noreferrer';li.append(a,make('small','',tr('sourceChecked')+' '+s.checkedOn),make('p','',s.supports));list.push(li);}$('source-list').replaceChildren(...list);}
  function render(){document.documentElement.lang=state.lang;document.title=local(D.title)+' | MacGyver Academy';$('language').value=state.lang;for(const node of document.querySelectorAll('[data-ui]')){const k=node.dataset.ui;if(k==='headline'){node.replaceChildren(...tr(k).split('\n').flatMap((t,i)=>i?[document.createElement('br'),document.createTextNode(t)]:[document.createTextNode(t)]));}else if(copy[state.lang][k])node.textContent=tr(k);}$('search').value=state.query;$('search').placeholder=tr('searchPlaceholder');$('type').replaceChildren(...['all',...Object.keys(D.activityTypes)].map(id=>{const o=make('option','',id==='all'?tr('allTypes'):local(D.activityTypes[id]));o.value=id;o.selected=state.type===id;return o;}));$('completed-count').textContent=completed+' / '+D.items.length;const note=document.querySelector('[data-ui=planned]');if(note)showPairs(note);const latest=$('latest-process-film');latest.hidden=!completed;if(completed){const first=D.items.filter(filmReady).at(-1);latest.href=filmUrl(first);latest.textContent=first.id+' · '+tr('watchProcess');}renderMap();renderCatalogue();renderSources();syncUrl();}
  let searchTimer;
  $('search').addEventListener('input',e=>{state.query=e.target.value;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{renderCatalogue();syncUrl();},120);});
  $('type').addEventListener('change',e=>{state.type=e.target.value;renderCatalogue();syncUrl();});
  $('clear').onclick=()=>{state.branch='all';state.type='all';state.query='';render();};
  $('show-all').onclick=()=>setBranch('all');
  $('language').addEventListener('change',e=>{state.lang=e.target.value==='en'?'en':'zh-TW';try{localStorage.setItem('mg-packaging-process-lang',state.lang);}catch{}render();});
  function applyHash(){const match=location.hash.match(/^#process-([CIFHBV]\d{2})$/);if(match&&items.has(match[1]))navigateItem(match[1]);}
  window.addEventListener('hashchange',applyHash);render();applyHash();
  window.MG_PACKAGING_PROCESS_ATLAS={version:'34.0.1',state:()=>({...state,completedFilms:completed,availableProcesses:D.items.filter(i=>filmReady(i)||hasPair(i)||hasReleaseTour(i)).length,visibleCount:resultItems().length,openIds:[...openIds]}),find:id=>items.get(id),filter:resultItems};
})();
