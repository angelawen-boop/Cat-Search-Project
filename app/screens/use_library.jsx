//@ The Library's memory (docs/library.md): which side of the page shows, the shelf's view, sort and theme chips, the covers read from the store, the open book card or form, and Acquired on a card.
//@piece useLibrary

// The Library (her design; docs/library.md). The screen hands in, by name, the ledger's rows and books and the
// document's commitBooks, the read-only stop, the confirm box and the error line; it hands back ONE object and no
// raw setter leaves it. Acquired on an exhibition card comes here (acquiredTap), so the card itself is unchanged.
function useLibrary({rows,books,commitBooks,readOnly,readOnlyStop:roStop,ask,showError}){
  const[side,setSide]=useState("front");
  const[view,setView]=useState("grid");
  const[sort,setSort]=useState("bought");
  const[rev,setRev]=useState(false);
  const[themeF,setThemeF]=useState(()=>new Set());
  // The Owned / All / Returned button (her design): Owned to start; kept as she left it while she turns the page.
  const[show,setShow]=useState("owned");
  const[covers,setCovers]=useState({});
  const coversAsked=useRef(false);
  // The open book: {mode:"card",id} or {mode:"edit",id (null for a new book),back (the card to return to),F}.
  const[M,setM]=useState(null);
  const rowsById=useMemo(()=>new Map(rows.map(r=>[r.id,r])),[rows]);
  const byArtist=useMemo(()=>artistPeriods(rows),[rows]);
  const shelf=useMemo(()=>shelfBooks(books,rowsById,{sort,rev,themes:themeF,byArtist,show}),[books,rowsById,sort,rev,themeF,byArtist,show]);
  // The shelf's theme chips: the themes of the books showing, Ex-themes always, and any chip that is on (her ask).
  const shelfThemes=useMemo(()=>{ const all=shelfBooks(books,rowsById,{sort,rev,byArtist,show});
    return new Set(THEME_CHIPS.map(([k])=>k).filter(k=>k==="exthemes"||themeF.has(k)||all.some(x=>themeMatch(x.r,new Set([k]))))); },[books,rowsById,themeF,byArtist,show]);
  // Covers are read from the store once, when the Library is first opened; any still held as text are then moved
  // into picture files (coversMove), never by a read-only copy.
  useEffect(()=>{ if(side!=="back"||coversAsked.current)return; coversAsked.current=true;
    coversRead().then(async({shown,toMove})=>{ setCovers(o=>({...shown,...o}));
      if(readOnly||!toMove.length)return; const moved=await coversMove(toMove); setCovers(o=>({...o,...moved})); }); },[side]);

  // THE TURN (her design): the title stays; the page under it swings on the screen's vertical centre line, like a
  // tabletop mirror, front (exhibitions) to back (the Library). Each side keeps its scroll place. Reduce-motion: a
  // plain switch. `stageRef` holds the turning page, `sideRef` the side on it.
  // `land` (a card's id, or a show's books' ids, from an arrow): the side opens with it second on the screen, the card or row of
  // covers before it at the top (her ask; first, it is at the top), and marks it briefly in `ink`; a tall card before
  // it gives way, so it is never below the middle. Places are measured with the side laid flat: measured mid-turn they
  // came out wrong.
  const scrollAt=useRef({front:0,back:0});
  const stageRef=useRef(null), sideRef=useRef(null), turning=useRef(false);
  function turn(land,ink){
    if(turning.current)return;
    const to=side==="front"?"back":"front", st=stageRef.current, sd=sideRef.current;
    scrollAt.current[side]=window.scrollY;
    let hit=[];
    const place=()=>{ let y=scrollAt.current[to]||0;
      const key=to==="front"?"data-ex-id":"data-book-id";
      const ids=land?[].concat(land):[];
      const els=[...document.querySelectorAll("["+key+"]")].filter(x=>ids.includes(x.getAttribute(key)));
      if(els.length){ const t=sd?sd.style.transform:""; if(sd)sd.style.transform="none";
        const top=Math.min(...els.map(x=>x.getBoundingClientRect().top)), above=[...document.querySelectorAll("["+key+"]")].map(x=>x.getBoundingClientRect().top).filter(v=>v<top-1);
        y=window.scrollY+(above.length?Math.max(Math.max(...above),top-window.innerHeight/2):top)-8;
        if(sd)sd.style.transform=t; hit=els; }
      window.scrollTo(0,y); };
    // A card is outlined at its edge; a book's cover and title a little outside theirs.
    const mark=()=>hit.forEach(el=>{
      if(to==="front"){ el.style.transition=MARK_FADE; el.style.boxShadow="0 0 0 2px "+ink; setTimeout(()=>{ el.style.boxShadow=""; },1600); return; }
      el.style.transition=MARK_FADE_BOOK; el.style.outlineOffset="4px"; el.style.outline=MARK_LINE+ink;
      setTimeout(()=>{ el.style.outlineColor="transparent"; setTimeout(()=>{ el.style.outline=""; },650); },1600); });
    const swap=()=>{ setSide(to); requestAnimationFrame(()=>{ place(); mark(); }); };
    let reduce=false; try{ reduce=matchMedia("(prefers-reduced-motion: reduce)").matches; }catch{}
    if(reduce||!st||!sd){ swap(); return; }
    turning.current=true;
    const aim=()=>{ const y=window.scrollY+window.innerHeight/2-(st.getBoundingClientRect().top+window.scrollY);
      st.style.perspective="2400px"; st.style.overflow="hidden"; st.style.perspectiveOrigin="50% "+y+"px"; sd.style.transformOrigin="50% "+y+"px"; };
    aim(); sd.style.transition=TURN_IN; sd.style.transform="rotateY(90deg)";
    setTimeout(()=>{
      sd.style.transition="none"; setSide(to);
      requestAnimationFrame(()=>{ place(); aim(); sd.style.transform="rotateY(-90deg)"; void sd.offsetWidth;
        sd.style.transition=TURN_OUT; sd.style.transform="rotateY(0deg)";
        setTimeout(()=>{ sd.style.transition=""; sd.style.transform=""; st.style.perspective=""; st.style.overflow=""; turning.current=false; mark(); },260); });
    },250);
  }

  // An exhibition card's arrow (her design): the shelf in Grid; a theme chip hiding the book turned off. It lands on
  // the show's books the Owned / All / Returned button shows; when it shows none of them, the button turns to All.
  // One book: by Bought, newest first, landing on it. Two or more: by Period, where one show's books sit together,
  // landing on them all (her decision).
  function goToBook(rowId,ink){
    const all=books.filter(x=>x.rowId===rowId&&!x.hidden); if(!all.length||side!=="front")return;
    let mine=all.filter(x=>bookShows(x,show));
    if(!mine.length){ setShow("all"); mine=all; }
    const r=rowsById.get(rowId);
    setView("grid"); setSort(mine.length>1?"period":"bought"); setRev(false);
    if(themeF.size&&r&&!themeMatch(r,themeF))setThemeF(new Set());
    turn(mine.map(x=>x.id),ink);
  }

  // Grid opens sorted by Bought, newest first; List by Period, oldest first (her decision).
  const pickView=v=>{ setView(v); setSort(v==="grid"?"bought":"period"); setRev(false); };
  const pickSort=k=>{ if(sort===k)setRev(x=>!x); else{ setSort(k); setRev(false); } };
  const toggleTheme=k=>setThemeF(s=>{ const n=new Set(s); n.has(k)?n.delete(k):n.add(k); return n; });
  const nextShow=()=>setShow(s=>SHELF_SHOWS[(SHELF_SHOWS.indexOf(s)+1)%SHELF_SHOWS.length]);

  const openBook=id=>setM({mode:"card",id});
  const closeBook=()=>setM(null);
  // The form, always one: a book to change, or a new one for a card (`extra`: another book from the same show,
  // its boxes empty and no editions offered).
  function startEdit(b,{rowId,extra,back}={}){
    const row=rowsById.get(b?b.rowId:rowId);
    if(!row)return;
    const eds=extra||(b&&b.extra)?[]:bookEditions(row);
    const base=b||(extra?{title:"",isbn:"",publisher:"",lang:"",binding:"hardcover"}:bookFromEdition(eds[0],row));
    setM({mode:"edit",id:b?b.id:null,back:back||null,F:{rowId:row.id,extra:!!(extra||(b&&b.extra)),eds,
      pick:b?(b.pick??null):(eds[0]?eds[0].isbn:null),
      title:base.title||"",isbn:fmtIsbn(base.isbn)||base.isbn||"",publisher:base.publisher||"",lang:base.lang||"",binding:base.binding||"hardcover",
      date:b?b.date||"":today(),from:b?b.from||"":"",fromNew:false,price:b?b.price||"":"",gst:b?(b.gst==="10"?"all":b.gst)||"":"",postage:b?b.postage||"":"",cond:b?b.cond||"new":"new",notes:b?b.notes||"":"",
      cover:null,err:null,open:null}});
  }
  const editBook=()=>{ const b=books.find(x=>x.id===M.id); if(b)startEdit(b); };
  const addAnother=()=>{ const b=books.find(x=>x.id===M.id); if(b)startEdit(null,{rowId:b.rowId,extra:true,back:b.id}); };
  const setF=ch=>setM(m=>m&&m.mode==="edit"?{...m,F:{...m.F,...ch,err:null}}:m);
  const typeField=(k,v)=>setF({[k]:k==="isbn"?(()=>{ const d=String(v).toUpperCase().replace(/[^0-9X]/g,"").slice(0,13); return d.length===13?d.slice(0,3)+"-"+d.slice(3):d; })()
    :k==="price"||k==="postage"?String(v).replace(/[^0-9.]/g,""):v});
  const toggleDrop=k=>setM(m=>m&&m.mode==="edit"?{...m,F:{...m.F,open:m.F.open===k?null:k}}:m);
  const closeDrop=()=>setM(m=>m&&m.mode==="edit"&&m.F.open?{...m,F:{...m.F,open:null}}:m);
  const pickDrop=(k,v)=>setM(m=>{ if(!m||m.mode!=="edit")return m;
    const ch=k==="binding"?{binding:v}:k==="cond"?{cond:v}:k==="gst"?{gst:v}:v===null?{fromNew:true,from:""}:{from:v,fromNew:false};
    return {...m,F:{...m.F,...ch,open:null,err:null}}; });
  // An edition picked fills the boxes below it; "+ Add" empties them for one not listed.
  const pickEdition=isbn=>setM(m=>{ if(!m||m.mode!=="edit")return m;
    const e=isbn?m.F.eds.find(x=>x.isbn===isbn):null, f=e?bookFromEdition(e,rowsById.get(m.F.rowId)):{title:"",isbn:"",publisher:"",lang:"",binding:"hardcover"};
    return {...m,F:{...m.F,pick:isbn||null,title:f.title,isbn:fmtIsbn(f.isbn)||"",publisher:f.publisher,lang:f.lang,binding:f.binding,err:null}}; });
  // Her photo, shrunk to the size a cover is shown at, as a JPEG file; shown in the form until Save keeps it.
  const chooseCover=file=>{ if(!file)return;
    const img=new Image(),u=URL.createObjectURL(file);
    img.onload=()=>{ const k=Math.min(1,480/Math.max(img.width,img.height)),c=document.createElement("canvas");
      c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(u); c.toBlob(b=>{ if(b)setF({cover:{blob:b,url:URL.createObjectURL(b)}}); },"image/jpeg",0.82); };
    img.src=u; };
  function saveBook(){
    if(roStop())return;
    const F=M.F, isbn=bookIsbn(F.isbn);
    if(isbn.bad){ setM({...M,F:{...F,err:W.bookIsbnBad}}); return; }
    if(!F.title.trim()){ setM({...M,F:{...F,err:W.bookNeedsTitle}}); return; }
    const now=new Date().toISOString(), old=M.id?books.find(x=>x.id===M.id):null;
    const b={...(old||{}),id:M.id||newBookId(),rowId:F.rowId,extra:F.extra,pick:F.pick,title:F.title.trim(),isbn:isbn.isbn,publisher:F.publisher.trim(),
      lang:F.lang.trim(),binding:F.binding,date:F.date,from:F.from.trim(),price:F.price,gst:F.gst,postage:F.postage,cond:F.cond,notes:F.notes.trim(),
      ...(old?{editedAt:now}:{addedAt:now})};
    const row=rowsById.get(F.rowId), next=markBookSave(books,b), card=row&&acquiringAfter(next,F.rowId,row.acquiring);
    commitBooks(next,card?markAcquiring(rows,F.rowId,card):null);
    if(F.cover){ setCovers(c=>({...c,[b.id]:F.cover.url}));
      coverWrite(b.id,F.cover.blob).then(src=>setCovers(c=>({...c,[b.id]:src}))).catch(e=>showError(say(W.coverNotKept,{why:String((e&&(e.message||e.code))||e)}))); }
    setM({mode:"card",id:b.id});
  }
  const cancelEdit=()=>setM(m=>m&&(m.id||m.back)?{mode:"card",id:m.id||m.back}:null);
  // Delete asks first (her wording), then the book is gone for good; the card follows what is left (acquiringAfter).
  const deleteBook=()=>{ const id=M.id, b=books.find(x=>x.id===id); if(!b)return;
    ask({title:W.deleteBookQuestion,yes:W.confirm,small:true,act:()=>{
      if(roStop())return;
      const next=markBookDelete(books,id), row=rowsById.get(b.rowId), card=row&&acquiringAfter(next,b.rowId,row.acquiring);
      commitBooks(next,card?markAcquiring(rows,b.rowId,card):null);
      coverDelete(id); setCovers(c=>{ const n={...c}; delete n[id]; return n; });
      setM(null); }}); };

  // Returned, ticked on a book's card (her design): the book stays, faint and stamped, and the card follows
  // (acquiringAfter): its last owned book returned, an Acquired card becomes No; unticked, Acquired again. No question.
  function toggleReturned(id){
    if(roStop())return;
    const b=books.find(x=>x.id===id); if(!b)return;
    const next=markBookReturned(books,id,!b.returned), row=rowsById.get(b.rowId), card=row&&acquiringAfter(next,b.rowId,row.acquiring);
    commitBooks(next,card?markAcquiring(rows,b.rowId,card):null);
  }

  // ACQUIRED ON AN EXHIBITION CARD (her design). Tapping Acquired opens the form, or brings back the books hidden
  // when the card stopped being owned. Leaving Acquired while the card has books she owns on the shelf asks first,
  // then hides them (returned books stay); anything else is the plain mark.
  function acquiredTap(id,v){
    if(roStop())return;
    const r=rowsById.get(id); if(!r)return;
    const next=r.acquiring===v?null:v, mine=books.filter(x=>x.rowId===id);
    if(next==="acquired"){
      if(mine.some(x=>x.hidden)){ commitBooks(markBooksHidden(books,id,false),markAcquiring(rows,id,v)); return; }
      startEdit(null,{rowId:id}); return;
    }
    const shown=mine.filter(x=>!x.hidden&&!x.returned);
    if(r.acquiring==="acquired"&&shown.length){
      ask({title:W.notAcquiredQuestion,text:shown.length>1?W.booksHiddenMany:W.booksHiddenOne,yes:W.confirm,
        act:()=>commitBooks(markBooksHidden(books,id,true),markAcquiring(rows,id,v))});
      return;
    }
    commitBooks(books,markAcquiring(rows,id,v));
  }
  return{side,turn,stageRef,sideRef,view,sort,rev,themeF,show,covers,shelf,shelfThemes,rowsById,M,books,
    pickView,pickSort,toggleTheme,nextShow,toggleReturned,openBook,closeBook,editBook,addAnother,typeField,toggleDrop,closeDrop,pickDrop,pickEdition,chooseCover,
    saveBook,cancelEdit,deleteBook,acquiredTap,goToBook};
}
//@piece TURN_IN,TURN_OUT

// Not words: the turn's CSS timings.
const TURN_IN="transform 240ms ease-in", TURN_OUT="transform 240ms ease-out", MARK_FADE="box-shadow 600ms ease", MARK_FADE_BOOK="outline-color 600ms ease", MARK_LINE="2px solid ";
