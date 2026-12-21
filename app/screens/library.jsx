//@ The Library's screens (docs/library.md): the title row with the shelf icon, the back of the page (View, Sort and Theme rows, the grid and the list), a book's card, its form and the form's drop-downs.
//@piece ShelfIcon

// The shelf icon: three books, one leaning (her pick, weight "C").
function ShelfIcon({C,size}){
  return(<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.soft} strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <rect x="3" y="5" width="3.5" height="14"/><rect x="7.5" y="3" width="3.5" height="16"/><path d="M12.6 6.3l3.3-1.1 4.4 13.2-3.3 1.1z"/><path d="M2 21h20"/></svg>);
}
//@piece TitleRow

// The title, which stays still while the page under it turns, and the shelf icon on its baseline at the right.
function TitleRow({ui,side,turn}){
  const{C}=ui;
  const label=side==="back"?W.exhibitionsIcon:W.libraryIcon;
  return(
    <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",gap:10}}>
      <h1 style={{fontFamily:"'Fraunces',Georgia,serif",fontSize:36,lineHeight:1,fontWeight:500,margin:0,letterSpacing:"-0.02em"}}>{W.headline}<span style={{color:C.title}}>{W.headlineEnd}</span></h1>
      <button onClick={turn} aria-label={label} title={label} style={{background:"none",border:"none",cursor:"pointer",padding:4,margin:"0 -4px 0 0",lineHeight:0,borderRadius:4}}><ShelfIcon C={C} size={22}/></button>
    </div>
  );
}
//@piece TICK

// The small tick beside a chosen word or edition (never solid black: her decision).
const TICK=C=><svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke={C.action} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flex:"none",display:"block"}}><path d="M2.5 6.3l2.4 2.4 4.6-5"/></svg>;
//@piece CHEVRON

const CHEVRON=(C,open)=><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke={C.soft} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flex:"none",transition:"transform 120ms ease",transform:open?"rotate(180deg)":"none"}}><path d="M2 3.5l3 3 3-3"/></svg>;
//@piece GoIcon

// The arrow between a book and its exhibition card: an arrow going into a card (her pick, "C"), the same size on both
// sides. Cropped to its drawn edge, line included; `style` places it.
const GoIcon=({style})=><svg width="18" height="13.125" viewBox="0 3.25 24 17.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"block",flex:"none",...style}}><rect x="9" y="4" width="11" height="16" rx="1.5"/><path d="M2.5 12h10"/><path d="M9.5 9l3 3-3 3"/></svg>;
//@piece CAP_CENTRE

// Not words: lowers the 13.125px arrow, set on a line, so its middle meets the middle of the line's capitals.
const CAP_CENTRE="translateY(calc((13.125px - 1cap) / 2))";
//@piece DOT

// The separator between facts on one line: a small, light middle dot (her decision).
const DOT=C=><span style={{color:C.soft,padding:"0 .4em",fontWeight:400}}>{"·"}</span>;
//@piece dotted

// Facts on one line, the light dot between them; nothing for a missing one.
const dotted=(C,parts)=>{ const p=parts.filter(Boolean); return p.map((x,i)=><React.Fragment key={i}>{i?DOT(C):null}{x}</React.Fragment>); };
//@piece BookCover

// A cover: her picture from the store, or a plain tile with the title.
function BookCover({C,img,title,small}){
  if(img)return <img src={img} alt="" style={{maxWidth:"100%",maxHeight:"100%",display:"block",boxShadow:"0 1px 3px rgba(0,0,0,.35)"}}/>;
  return <div style={{width:"100%",height:"100%",background:C.card,border:"1px solid "+C.rule,display:"flex",alignItems:"center",justifyContent:"center",padding:small?3:8,fontFamily:"'Fraunces',Georgia,serif",fontSize:small?7:11,lineHeight:1.25,color:C.soft,textAlign:"center",overflow:"hidden"}}>{title}</div>;
}
//@piece ReturnedStamp

// A returned book's stamp (her design): the Owned stamp's shape and type, in rose, a little see-through.
const ReturnedStamp=({C,style})=><span style={{fontSize:9,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",color:C.returned,background:C.returnedBg,padding:"2px 7px",borderRadius:3,whiteSpace:"nowrap",lineHeight:"normal",display:"inline-block",opacity:RETURNED_STAMP_SEE,...style}}>{W.bookReturned}</span>;
//@piece RETURNED_STAMP_SEE

// Not words: the stamp is 15% see-through (her pick); a returned book on the shelf is as faint as a dismissed card.
const RETURNED_STAMP_SEE=0.85, RETURNED_FAINT=0.55;
//@piece shelfShowWord

const shelfShowWord=k=>k==="owned"?W.chipOwned:k==="all"?W.shelfAll:W.bookReturned;
//@piece GridCover

// A grid cover: a returned book's cover faint, its stamp on the picture's top-right corner. The picture keeps the
// size BookCover gives it (no larger than its space), the stamp laid over it.
function GridCover({C,img,title,returned}){
  if(!returned)return <BookCover C={C} img={img} title={title}/>;
  if(!img)return <div style={{position:"relative",display:"flex",width:"100%",height:"100%"}}><div style={{display:"flex",width:"100%",height:"100%",opacity:RETURNED_FAINT}}><BookCover C={C} img={img} title={title}/></div><ReturnedStamp C={C} style={{position:"absolute",top:4,right:4}}/></div>;
  return(<div style={{display:"grid"}}>
    <img src={img} alt="" style={{gridArea:"1/1",maxWidth:"100cqw",maxHeight:"100cqh",display:"block",boxShadow:"0 1px 3px rgba(0,0,0,.35)",opacity:RETURNED_FAINT}}/>
    <ReturnedStamp C={C} style={{gridArea:"1/1",justifySelf:"end",alignSelf:"start",margin:"4px 4px 0 0"}}/>
  </div>);
}
//@piece boughtLine

// The short purchase line in the list: date bought · price · where from.
const boughtLine=(C,b)=>dotted(C,[bookDate(b.date),bookDollars(bookTotal(b)),b.from]);
//@piece LibraryShelf

// The back of the page: View, Sort and Theme, then the grid or the list. Period sort shows the period dividers.
function LibraryShelf({ui,lib}){
  const{C,chip}=ui;
  const{view,sort,rev,themeF,shelf,covers}=lib;
  const lab={fontSize:9,letterSpacing:"0.12em",textTransform:"uppercase",color:C.soft,marginRight:2};
  const row={display:"flex",gap:4,flexWrap:"wrap",alignItems:"center"};
  const arrow=k=>sort!==k?"":(k==="price")!==rev?" ↑":" ↓";
  const byArtist=artistPeriods([...lib.rowsById.values()]);
  const div=(x,i)=>sort==="period"&&(i===0||periodOf(shelf[i-1].r,byArtist)!==periodOf(x.r,byArtist))?
    <div style={{gridColumn:"1/-1",display:"flex",alignItems:"center",gap:8,margin:"2px 2px",color:C.soft}}><div style={{flex:1,height:1,background:C.rule}}/><span style={{fontSize:9.5,letterSpacing:"0.1em",textTransform:"uppercase"}}>{PERIOD_NAME[periodOf(x.r,byArtist)]||W.bandNotLabelled}</span><div style={{flex:1,height:1,background:C.rule}}/></div>:null;
  return(<>
    <div style={{margin:"14px 0 12px",display:"flex",flexDirection:"column",gap:5}}>
      <div style={row}><span style={lab}>{W.viewRow}</span>
        <button onClick={()=>lib.pickView("grid")} style={chip(view==="grid")}>{W.viewGrid}</button>
        <button onClick={()=>lib.pickView("list")} style={chip(view==="list")}>{W.viewList}</button></div>
      <div style={row}><span style={lab}>{W.sortRow}</span>
        {[["period",W.sortPeriod],["bought",W.sortBought],["price",W.sortPrice]].map(([k,l])=><button key={k} onClick={()=>lib.pickSort(k)} style={chip(sort===k)}>{l+arrow(k)}</button>)}</div>
      <div style={row}><span style={lab}>{W.themeRow}</span>
        {THEME_CHIPS.filter(([k])=>lib.shelfThemes.has(k)).map(([k,l])=><button key={k} onClick={()=>lib.toggleTheme(k)} style={chip(themeF.has(k))}>{l}</button>)}</div>
    </div>
    {!shelf.length?<div style={{background:C.card,border:"1px solid "+C.rule,borderRadius:5,padding:18,fontSize:12.5,color:C.soft}}>{W.nothingMatches}</div>
    :view==="grid"?<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(98px,1fr))",gap:"18px 14px"}}>
      {shelf.map((x,i)=><React.Fragment key={x.b.id}>{div(x,i)}
        <button data-book-id={x.b.id} onClick={()=>lib.openBook(x.b.id)} style={{background:"none",border:"none",padding:0,cursor:"pointer",color:C.ink,textAlign:"left",display:"flex",flexDirection:"column",gap:6}}>
          <div style={{aspectRatio:"5/7",display:"flex",alignItems:"center",justifyContent:"center",width:"100%",containerType:"size"}}><GridCover C={C} img={covers[x.b.id]} title={x.b.title} returned={!!x.b.returned}/></div>
          <div style={{fontFamily:"'Fraunces',Georgia,serif",fontSize:12,lineHeight:1.25,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",opacity:x.b.returned?RETURNED_FAINT:1}}>{x.b.title}</div>
        </button></React.Fragment>)}</div>
    :<div style={{display:"grid",gridTemplateColumns:"1fr",gap:10}}>
      {shelf.map((x,i)=><React.Fragment key={x.b.id}>{div(x,i)}
        <button onClick={()=>lib.openBook(x.b.id)} style={{background:C.card,border:"1px solid "+C.rule,borderRadius:5,display:"flex",gap:12,padding:"10px 12px",alignItems:"center",cursor:"pointer",textAlign:"left",width:"100%",color:C.ink}}>
          {(()=>{ const f=x.b.returned?{opacity:RETURNED_FAINT}:{}, title=<div style={{fontFamily:"'Fraunces',Georgia,serif",fontSize:15,lineHeight:1.25,fontWeight:500,...(x.b.returned?{flex:1,minWidth:0}:{}),...f}}>{x.b.title}</div>;
            // A returned book: faint, its stamp in the line's top-right corner, the title wrapping beside it.
            return <>
          <div style={{width:44,flex:"none",aspectRatio:"5/7",display:"flex",alignItems:"center",...f}}><BookCover C={C} img={covers[x.b.id]} title={x.b.title} small/></div>
          <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",gap:3}}>
            {x.b.returned?<div style={{display:"flex",gap:8,alignItems:"flex-start"}}>{title}<ReturnedStamp C={C} style={{flex:"none",marginTop:2}}/></div>:title}
            <div style={{fontSize:11,color:C.soft,lineHeight:1.4,...f}}>{(MU[x.r.museumId]||{}).card||""}</div>
            <div style={{fontSize:11,color:C.body,...f}}>{boughtLine(C,x.b)}</div>
          </div></>; })()}
        </button></React.Fragment>)}</div>}
  </>);
}
//@piece BookDrop

// A drop-down in the form: the field shows the choice; tapped, a short list opens just under it, in the card,
// the chosen word with a small tick at the right. `add` puts "+ Add" first (the From list).
function BookDrop({C,inp,name,opts,value,open,add,clear,cap,lib}){
  return(<div style={{position:"relative"}}>
    <button type="button" onClick={()=>lib.toggleDrop(name)} aria-haspopup="listbox" aria-expanded={open}
      style={{...inp,display:"flex",alignItems:"center",justifyContent:"space-between",gap:6,textAlign:"left",cursor:"pointer",borderColor:open?C.soft:C.rule,textTransform:cap?"capitalize":"none",...(clear?{gap:2,paddingRight:5}:{})}}>
      <span style={{whiteSpace:"nowrap",overflow:"hidden",textTransform:clear?"capitalize":undefined}}>{(o=>o[2]||o[1])(opts.find(o=>o[0]===value)||[null," "])}</span>{CHEVRON(C,open)}</button>
    {open&&<div role="listbox" style={{position:"absolute",left:clear?"auto":0,right:0,minWidth:clear?"max-content":undefined,...(clear?{bottom:"calc(100% + 3px)"}:{top:"calc(100% + 3px)"}),zIndex:5,background:C.card,border:"1px solid "+C.rule,borderRadius:4,padding:"3px 0",boxShadow:"0 4px 14px rgba(0,0,0,0.22)",display:"flex",flexDirection:"column",maxHeight:212,overflow:"auto"}}>
      {[...(add?[[null,W.plusAdd]]:[]),...(clear?[["",W.clear]]:[]),...opts].map(([k,l])=><button key={String(k)} type="button" role="option" aria-selected={k===value} onClick={()=>lib.pickDrop(name,k)}
        style={{flex:"none",background:"none",border:"none",textAlign:"left",padding:"0 8px",height:34,fontSize:12.5,color:clear&&k===""?C.soft:k===value?C.ink:C.body,cursor:"pointer",textTransform:cap?"capitalize":"none",display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>{l}{k===value&&k!==null&&k!==""?TICK(C):null}</button>)}
    </div>}
  </div>);
}
//@piece BookBox

// The book's pop-up, in the app's confirm-box style: its card, or Edit's form in its place. Close returns her
// exactly where she was.
function BookBox({ui,lib,goToExhibition}){
  const{C,sBtn,pBtn}=ui;
  const fileRef=useRef(null);
  const{M}=lib;
  if(!M)return null;
  const lab={display:"block",fontSize:9,letterSpacing:"0.12em",textTransform:"uppercase",color:C.soft,marginBottom:4};
  const sec={paddingTop:9,marginTop:9,borderTop:"1px solid "+C.rule};
  const sv={fontSize:12.5,lineHeight:1.5,color:C.body};
  const inp={padding:"5px 8px",fontSize:12.5,border:"1px solid "+C.rule,borderRadius:4,background:C.card,color:C.ink,fontFamily:"inherit",width:"100%",lineHeight:1.45,boxSizing:"border-box"};
  const f={display:"flex",flexDirection:"column",gap:4,marginTop:10};
  const two={display:"grid",gridTemplateColumns:"1fr 1fr",gap:8};
  const covBox={width:84,flex:"none",aspectRatio:"5/7",display:"flex",alignItems:"flex-start"};
  const titleSt={fontFamily:"'Fraunces',Georgia,serif",fontSize:18,lineHeight:1.2,fontWeight:500,letterSpacing:"-0.01em",margin:"-4px 0 0"};
  let body;
  if(M.mode==="card"){
    const b=lib.books.find(x=>x.id===M.id), r=b&&lib.rowsById.get(b.rowId);
    if(!b||!r)return null;
    const total=bookTotal(b);
    // Bought: "date · $86.63 · $106.43 all in" (the book with its GST, then the total; the price alone with no GST or shipping), then where from, then "Used" on
    // its own line; New is not shown (her decision).
    const price=bookHasPostage(b)?dotted(C,[bookDollars(bookPriceShown(b)),say(W.bookShipped,{total:bookDollars(total)})]):bookDollars(bookMoney(b.price));
    const line1=dotted(C,[bookDate(b.date),price]);
    const bk=[b.publisher,b.isbn?W.isbnLabel+(fmtIsbn(b.isbn)||b.isbn):"",dotted(C,[bookLangShown(b.lang),bookBindingWord(b.binding)])].filter(x=>Array.isArray(x)?x.length:x);
    const bought=[bookDate(b.date)||bookMoney(b.price)!==null?line1:null,b.from||null,b.cond==="used"?W.condUsed:null].filter(Boolean);
    body=<>
      <div style={{display:"flex",gap:20,alignItems:"flex-start",marginBottom:12}}>
        <div style={covBox}><BookCover C={C} img={lib.covers[b.id]} title={b.title}/></div>
        <div style={{flex:1,alignSelf:"stretch",display:"flex",flexDirection:"column",justifyContent:"space-between",gap:12}}>
          {/* A returned book's stamp on the line under the title, its right edge on Edit's (her design). */}
          <div style={{display:"flex",flexDirection:"column"}}>
            <h2 style={titleSt}>{b.title}</h2>
            {b.returned&&<ReturnedStamp C={C} style={{alignSelf:"flex-end",marginTop:2}}/>}
          </div>
          <button onClick={lib.editBook} style={{...pBtn,alignSelf:"flex-end"}}>{W.bookEdit}</button>
        </div>
      </div>
      {/* The exhibition's title wraps beside the arrow to its card, the arrow centred on the capitals of the title's
          first line (her ask): set on the line, then lowered by half of what it stands above the capitals. Venue and
          run each on their own line. */}
      <div style={sec}><span style={lab}>{W.bookExhibition}</span><div style={sv}>
        <div style={{display:"flex",gap:12,alignItems:"baseline"}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontFamily:"'Fraunces',Georgia,serif",fontSize:14,color:C.ink}}>{r.title}</div>
            {(MU[r.museumId]||{}).card&&<div>{MU[r.museumId].card}</div>}
            {bookRun(r)&&<div>{bookRun(r)}</div>}
          </div>
          <button onClick={()=>goToExhibition(r.id)} aria-label={W.goToExhibition} title={W.goToExhibition} style={{flex:"none",display:"flex",background:"none",border:"none",cursor:"pointer",padding:"0 2px",margin:"0 -2px 0 0",color:C.action,fontFamily:"'Fraunces',Georgia,serif",fontSize:14}}><GoIcon style={{transform:CAP_CENTRE}}/></button>
        </div>
        <button onClick={lib.addAnother} style={{display:"block",margin:"6px 0 0 auto",background:"none",border:"none",color:C.action,fontSize:11,fontWeight:600,cursor:"pointer",padding:"3px 0"}}>{W.addAnotherBook}</button>
      </div></div>
      {bk.length>0&&<div style={sec}><span style={lab}>{W.bookBook}</span><div style={sv}>{bk.map((x,i)=><div key={i}>{x}</div>)}</div></div>}
      {/* Bought, always: the Returned tick at the right of its first line, in Add another book's type, grey (her
          design). The word comes first in the line, so the line sits on its baseline; the box is drawn left of it. */}
      <div style={sec}><span style={lab}>{W.sortBought}</span><div style={sv}>
        <div style={{display:"flex",gap:12,alignItems:"baseline"}}>
          <div style={{flex:1,minWidth:0}}>{bought[0]||null}</div>
          <button role="checkbox" aria-checked={!!b.returned} onClick={()=>lib.toggleReturned(b.id)} style={{flex:"none",display:"flex",flexDirection:"row-reverse",alignItems:"baseline",gap:5,background:"none",border:"none",color:C.soft,fontSize:11,fontWeight:600,cursor:"pointer",padding:"3px 0",fontFamily:"inherit"}}>
            <span>{W.bookReturned}</span>
            <span style={{alignSelf:"center",width:10,height:10,border:"1px solid "+C.soft,borderRadius:2,display:"grid",placeItems:"center",boxSizing:"border-box"}}>{b.returned?<svg width="8" height="8" viewBox="0 0 12 12" fill="none" stroke={C.soft} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"block"}}><path d="M2.5 6.3l2.4 2.4 4.6-5"/></svg>:null}</span>
          </button>
        </div>
        {bought.slice(1).map((x,i)=><div key={i}>{x}</div>)}
      </div></div>
      {b.notes&&<div style={sec}><span style={lab}>{W.bookNotes}</span><div style={{...sv,whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{b.notes}</div></div>}
      <div style={{display:"flex",gap:8,justifyContent:"flex-end",alignItems:"center",marginTop:16}}><button onClick={lib.closeBook} style={sBtn}>{W.bookClose}</button></div>
    </>;
  }else{
    const F=M.F, r=lib.rowsById.get(F.rowId);
    if(!r)return null;
    const head=F.extra?F.title:(F.title||r.catalogueTitle||r.title);
    const cover=F.cover?F.cover.url:(M.id?lib.covers[M.id]:null);
    const total=say(W.bookTotalIs,{total:bookDollars(bookTotal(F)||0)});
    body=<div onClick={e=>{ if(F.open&&!e.target.closest("[aria-haspopup],[role=listbox]"))lib.closeDrop(); }}>
      <div style={{display:"flex",gap:20,alignItems:"flex-start",marginBottom:12}}>
        <div style={covBox}><BookCover C={C} img={cover} title={head}/></div>
        <div style={{display:"flex",flexDirection:"column",gap:12,alignItems:"flex-start"}}>
          <h2 style={titleSt}>{head}</h2>
          <button onClick={()=>fileRef.current&&fileRef.current.click()} style={sBtn}>{W.changeCover}</button>
          <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>{ const x=e.target.files&&e.target.files[0]; e.target.value=""; lib.chooseCover(x); }}/>
        </div>
      </div>
      {F.eds.length>0&&<div style={f}><span style={lab}>{W.bookEdition}</span><div style={{display:"flex",flexDirection:"column",gap:4}}>
        {[...F.eds.map(e=>[e.isbn,<><span style={{whiteSpace:"nowrap",flex:"none"}}>{fmtIsbn(e.isbn)}</span><span>{dotted(C,[e.lang,bookEditionWord(e.binding)]).length?dotted(C,[e.lang,bookEditionWord(e.binding)]):e.title}</span></>]),[null,W.plusAdd]].map(([k,l])=>
          <button key={String(k)} onClick={()=>lib.pickEdition(k)} style={{display:"flex",gap:8,alignItems:"baseline",textAlign:"left",padding:"5px 8px",border:"1px solid "+(F.pick===k?C.action:C.rule),borderRadius:4,background:"transparent",color:F.pick===k?C.ink:C.soft,fontSize:11,fontWeight:500,cursor:"pointer"}}>
            {l}{F.pick===k?<span style={{alignSelf:"center",marginLeft:"auto"}}>{TICK(C)}</span>:null}</button>)}
      </div></div>}
      <div style={f}><span style={lab}>{W.title}</span><input style={inp} value={F.title} onChange={e=>lib.typeField("title",e.target.value)}/></div>
      <div style={f}><span style={lab}>{W.isbnLabel.trim()}</span><input style={inp} inputMode="numeric" maxLength={14} value={F.isbn} onChange={e=>lib.typeField("isbn",e.target.value)}/></div>
      <div style={two}>
        <div style={f}><span style={lab}>{W.publisher}</span><input style={inp} value={F.publisher} onChange={e=>lib.typeField("publisher",e.target.value)}/></div>
        <div style={f}><span style={lab}>{W.bookLanguage}</span><input style={inp} value={F.lang} onChange={e=>lib.typeField("lang",e.target.value)}/></div>
      </div>
      <div style={two}>
        <div style={f}><span style={lab}>{W.bookBinding}</span><BookDrop C={C} inp={inp} lib={lib} name="binding" open={F.open==="binding"} value={F.binding} opts={[["hardcover",W.hardCover],["paperback",W.softCover]]}/></div>
        <div style={f}><span style={lab}>{W.bookCondition}</span><BookDrop C={C} inp={inp} lib={lib} name="cond" cap open={F.open==="cond"} value={F.cond} opts={[["new",W.condNew],["used",W.condUsed]]}/></div>
      </div>
      <div style={two}>
        <div style={f}><span style={lab}>{W.sortBought}</span><div style={{position:"relative"}}><div style={inp}>{bookDate(F.date)}{" "}</div>
          <input type="date" value={F.date} aria-label={W.sortBought} onChange={e=>lib.typeField("date",e.target.value)} onClick={e=>{ try{e.target.showPicker();}catch{} }} style={{position:"absolute",inset:0,opacity:0,width:"100%",height:"100%",cursor:"pointer"}}/></div></div>
        <div style={f}><span style={lab}>{W.bookSeller}</span>{F.fromNew?<input style={inp} autoFocus value={F.from} onChange={e=>lib.typeField("from",e.target.value)}/>
          :<BookDrop C={C} inp={inp} lib={lib} name="from" open={F.open==="from"} value={F.from} add opts={bookSellers(lib.books,F.from).map(s=>[s,s])}/>}</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) auto",gap:8,alignItems:"end"}}>
        <div style={f}><span style={lab}>{W.sortPrice}</span><input style={inp} inputMode="decimal" value={F.price} onChange={e=>lib.typeField("price",e.target.value)}/></div>
        <div style={f}><span style={lab}>{W.bookPostage}</span><input style={inp} inputMode="decimal" value={F.postage} onChange={e=>lib.typeField("postage",e.target.value)}/></div>
        <div style={f}><span style={lab}>{W.bookGst}</span><BookDrop C={C} inp={inp} lib={lib} name="gst" open={F.open==="gst"} value={F.gst||""} clear opts={bookGstRates}/></div>
        {/* As wide as "Total $000.00", so the boxes keep their size from total to total under $1,000. */}
        <span style={{whiteSpace:"nowrap",textAlign:"right",minWidth:"6.6em",fontVariantNumeric:"tabular-nums",fontSize:11,color:C.soft,lineHeight:1.45,padding:"6px 0"}}>{total}</span>
      </div>
      {/* Notes: a box two lines tall to start, the text wrapping inside it; it grows with the text, never scrolling. */}
      <div style={f}><span style={lab}>{W.bookNotes}</span><textarea style={{...inp,resize:"none",overflow:"hidden",minHeight:"calc(2.9em + 12px)",display:"block"}} rows={2} value={F.notes}
        ref={t=>{ if(t){ t.style.height="auto"; t.style.height=t.scrollHeight+2+"px"; } }} onChange={e=>lib.typeField("notes",e.target.value)}/></div>
      {F.err&&<div style={{marginTop:10,padding:"7px 11px",border:"1px solid "+C.accent,borderRadius:4,fontSize:11.5,color:C.accent}}>{F.err}</div>}
      <div style={{display:"flex",gap:8,justifyContent:"flex-end",alignItems:"center",marginTop:16}}>
        {M.id&&<button onClick={lib.deleteBook} style={{marginRight:"auto",background:"none",border:"none",color:C.soft,fontSize:11,textDecoration:"underline",cursor:"pointer",padding:0}}>{W.bookDelete}</button>}
        <button onClick={lib.cancelEdit} style={sBtn}>{W.cancel}</button>
        <button onClick={lib.saveBook} style={pBtn}>{W.save}</button>
      </div>
    </div>;
  }
  // Under the confirm box (1200), which asks before a delete. As tall as the screen allows, so the form fits without scrolling.
  return(<div onClick={e=>{ if(e.target===e.currentTarget&&M.mode==="card")lib.closeBook(); }} style={{position:"fixed",inset:0,background:C.scrim,display:"grid",placeItems:"center",padding:"10px 16px",zIndex:1150}}>
    <div role="dialog" aria-modal="true" style={{background:C.card,border:"1px solid "+C.rule,borderRadius:8,width:"100%",maxWidth:420,maxHeight:"calc(100dvh - 20px)",overflow:"auto",padding:"18px 20px",boxShadow:"0 6px 24px rgba(0,0,0,0.25)",boxSizing:"border-box"}}>{body}</div>
  </div>);
}
