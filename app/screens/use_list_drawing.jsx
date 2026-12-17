//@ The list's drawing: how much of the list is drawn as she scrolls, the jumps to a period and to the bottom, and the top and bottom buttons.
//@piece useListDrawing

// Memory and effects of drawing the list a stretch at a time. It takes the list, the token that changes when
// a filter or the sort does, the scrubber's groups and whether the exhibitions side is showing; it hands back what
// the layout draws from and the jumps.
function useListDrawing(view,viewToken,scrubGroups,onFront){
  const[showTop,setShowTop]=useState(false); // show the return-to-top button once scrolled down
  useEffect(()=>{const onScroll=()=>setShowTop(window.scrollY>400);window.addEventListener("scroll",onScroll,{passive:true});onScroll();return()=>window.removeEventListener("scroll",onScroll);},[]);
  // DRAWN AS SHE SCROLLS: the first DRAW_STEP cards, then DRAW_STEP more each time the end
  // of the drawn list nears the screen. A new filter, sort or search starts again from the
  // top (viewToken). Jump to bottom draws the rest first. No IntersectionObserver → all.
  // A book's arrow draws only a few cards around its exhibition (`from`, `small`): drawing every card above it
  // held the page blank mid-turn (her video). The rest come LAND_STEP at a time as she scrolls either way.
  const[drawn,setDrawn]=useState({token:null,n:DRAW_STEP,from:0,small:false});
  const mine=drawn.token===viewToken;
  const drawLimit=typeof IntersectionObserver==="undefined"?Infinity:mine?drawn.n:DRAW_STEP;
  const drawFrom=typeof IntersectionObserver==="undefined"||!mine?0:drawn.from;
  const step=mine&&drawn.small?LAND_STEP:DRAW_STEP;
  const moreRef=useRef(null), aboveRef=useRef(null);
  useEffect(()=>{
    const el=moreRef.current;
    if(!el)return;
    const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting))setDrawn(d=>({...d,token:viewToken,n:drawLimit+step,from:drawFrom})); },{rootMargin:"1500px 0px"});
    io.observe(el);
    return()=>io.disconnect();
  },[viewToken,drawLimit,drawFrom,step,view.length,onFront]);
  // Cards drawn in above the screen: the card she was looking at is held where it was on the screen. Measured by
  // offsetTop, which the page's turn does not move, less the scroll, which a browser's own anchoring may have moved.
  const anchor=useRef(null);
  useEffect(()=>{
    const el=aboveRef.current;
    if(!el)return;
    const io=new IntersectionObserver(es=>{ if(!es.some(e=>e.isIntersecting))return;
      const first=el.parentElement.querySelector("[data-ex-id]");
      anchor.current=first?{el:first,at:first.offsetTop-window.scrollY}:null;
      setDrawn(d=>({...d,token:viewToken,n:drawLimit,from:Math.max(0,drawFrom-LAND_STEP),small:drawFrom-LAND_STEP>0})); },{rootMargin:"1500px 0px"});
    io.observe(el);
    return()=>io.disconnect();
  },[viewToken,drawLimit,drawFrom,onFront]);
  React.useLayoutEffect(()=>{ const a=anchor.current; if(!a)return; anchor.current=null;
    if(a.el.isConnected){ const d=a.el.offsetTop-window.scrollY-a.at; if(Math.abs(d)>0.5)window.scrollBy(0,d); } },[drawFrom]);
  const wantBottom=useRef(false);
  useEffect(()=>{ if(wantBottom.current){ wantBottom.current=false; window.scrollTo({top:document.documentElement.scrollHeight,behavior:"smooth"}); } });
  const wantPeriod=useRef(null);
  const scrollToPeriod=k=>{
    const el=document.querySelector("[data-period=\""+k+"\"]");
    if(el)window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-8,behavior:"auto"});
  };
  useEffect(()=>{ if(wantPeriod.current){ const k=wantPeriod.current; wantPeriod.current=null; scrollToPeriod(k); } });
  const jumpToPeriod=useCallback(k=>{
    const x=scrubGroups.find(g=>g.key===k); if(!x)return;
    if(x.at>=drawLimit||x.at<drawFrom){ wantPeriod.current=k; setDrawn({token:viewToken,n:Math.max(drawLimit,x.at+DRAW_STEP),from:Math.min(drawFrom,x.at),small:false}); }
    else scrollToPeriod(k);
  },[scrubGroups,drawLimit,drawFrom,viewToken]);
  const jumpToBottom=()=>{
    if(view.length>drawLimit){ wantBottom.current=true; setDrawn({token:viewToken,n:Infinity,from:drawFrom,small:false}); }
    else window.scrollTo({top:document.documentElement.scrollHeight,behavior:"smooth"});
  };
  // Return to top: with the top of the list not drawn (after a book's arrow), the list starts again from its top.
  const returnToTop=()=>{
    if(drawFrom>0){ setDrawn({token:viewToken,n:DRAW_STEP,from:0,small:false}); requestAnimationFrame(()=>window.scrollTo({top:0})); }
    else window.scrollTo({top:0,behavior:"smooth"});
  };
  // A book's arrow going to its exhibition, the i-th card: the few cards around it, and whether they are drawn.
  const around=i=>({from:Math.max(0,i-LAND_BEFORE),n:i+LAND_AFTER});
  const drawAround=useCallback(i=>{ const w=around(i); setDrawn({token:viewToken,n:w.n,from:w.from,small:true}); },[viewToken]);
  const drawnAround=i=>{ const w=around(i); return drawFrom===w.from&&drawLimit===w.n; };
  return{drawLimit,drawFrom,moreRef,aboveRef,showTop,jumpToPeriod,jumpToBottom,returnToTop,drawAround,drawnAround};
}
