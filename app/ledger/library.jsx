//@ The Library (docs/library.md): the books she owns, one record each, tied to an exhibition card by its id; what the shelf shows and in what order; the covers in the page's store.
//@piece bookEditions

// THE LIBRARY (her design; docs/library.md). A book is its own record, tied to an exhibition card by
// `rowId`, keeping its own copy of the book's facts: a later search never changes them. The exhibition's
// title, venue and dates are always read from the card. The editions the catalogue search found for a
// card, card's book first, each with what the search learned of it: {isbn,title,publisher,lang,binding}.
function bookEditions(row){
  if(!row)return [];
  const vs=Array.isArray(row.editions)?row.editions.filter(v=>v&&v.isbn13):[];
  const ordered=versionOrder(vs,row.museumId).map(i=>vs[i]);
  const out=[],seen=new Set();
  const add=(isbn,v)=>{ if(!isbn||seen.has(isbn))return; seen.add(isbn);
    out.push({isbn,title:(v&&v.title)||row.catalogueTitle||row.title||"",publisher:(v&&v.publisher)||(isbn===row.isbn13?row.publisher:"")||"",
      lang:(v&&v.lang)||"",binding:v&&(v.binding==="hardcover"||v.binding==="paperback")?v.binding:""}); };
  if(row.isbn13)add(row.isbn13,vs.find(v=>v.isbn13===row.isbn13));
  for(const v of ordered)add(v.isbn13,v);
  return out;
}
//@piece bookFromEdition

// A book's facts from one edition; Hardcover unless the edition says Paperback (her decision).
const bookFromEdition=(e,row)=>({title:(e&&e.title)||(row&&(row.catalogueTitle||row.title))||"",isbn:(e&&e.isbn)||"",
  publisher:(e&&e.publisher)||"",lang:(e&&e.lang)||"",binding:(e&&e.binding)||"hardcover"});
//@piece seededBookId

// The book made for a card already owned has a fixed id, so the cover a session fetched for it can be
// stored ahead (covers/<id>).
const seededBookId=rowId=>"b-"+rowId;
//@piece seedBooks

// A ledger saved before the Library (no `books` in it): one book for every card marked Acquired, its facts
// from the card's book, the purchase details empty.
function seedBooks(rows){
  return (rows||[]).filter(r=>r.acquiring==="acquired").map(r=>({id:seededBookId(r.id),rowId:r.id,
    ...bookFromEdition(bookEditions(r)[0],r),pick:bookEditions(r)[0]?bookEditions(r)[0].isbn:null,
    extra:false,date:"",from:"",price:"",gst:"",postage:"",cond:"new"}));
}
//@piece booksOf

// The books a loaded ledger brings: its own, or, from a ledger saved before the Library, the seeded ones.
const booksOf=(books,rows)=>Array.isArray(books)?books:seedBooks(rows);
//@piece newBookId

const newBookId=()=>"b"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
//@piece bookMoney

// A price as typed ("78.75"), as a number; null when none.
const bookMoney=v=>{ const s=String(v??"").trim(); if(!s)return null; const n=Number(s); return isFinite(n)?n:null; };
//@piece bookHasPostage

// GST chosen or shipping entered: the card then shows the total as well as the book's price.
const bookHasPostage=b=>(bookMoney(b.postage)||0)>0||!!b.gst;
//@piece bookGstRates

// The GST choices (her ask; sellers charge it differently): 10% on the book price, or 10% on the book and its
// shipping. "Clear" empties the choice.
// Each: [value, its words in the list, its word in the narrow box ("book", shown capitalised)].
const bookGstRates=[["book",W.gstBook,W.bookBook],["all",W.gstAll,W.gstAllShort]];
//@piece bookPriceShown

// The book's price as the card shows it: with its 10% GST when GST is chosen (either way, the book carries it).
function bookPriceShown(b){
  const p=bookMoney(b.price);
  if(p===null)return null;
  return b.gst==="book"||b.gst==="all"?Math.round(p*110)/100:p;
}
//@piece bookTotal

// The total: book price and shipping (stored as `postage`), plus GST as chosen, to the cent; null when none is known.
// A book saved at 62.1 holds a percentage on both ("10" or "15").
function bookTotal(b){
  const p=bookMoney(b.price)||0, s=bookMoney(b.postage)||0;
  if(bookMoney(b.price)===null&&!bookHasPostage(b))return null;
  const g=b.gst==="book"?p*0.1:b.gst==="all"?(p+s)*0.1:(p+s)*(bookMoney(b.gst)||0)/100;
  return Math.round((p+s+g)*100)/100;
}
//@piece bookDollars

const bookDollars=n=>n===null||n===undefined?"":"$"+Number(n).toFixed(2);
//@piece bookDate

// A Library date, month first ("Jun 14, 2024").
function bookDate(d){
  if(!d)return "";
  const x=new Date(d+"T00:00:00");
  return isNaN(x)?"":W.monthsShort[x.getMonth()]+" "+x.getDate()+", "+x.getFullYear();
}
//@piece bookRun

// The exhibition's run on a book's card, month first.
function bookRun(row){
  const a=bookDate(row.startDate),b=bookDate(row.endDate);
  return a&&b?a+" – "+b:b?say(W.until,{date:b}):a?say(W.bookFrom,{date:a}):"";
}
//@piece bookLangShown

// English is assumed and never shown (her decision); any other language, or two, is.
const bookLangShown=l=>/^\s*english\s*$/i.test(String(l||""))?"":String(l||"").trim();
//@piece bookBindingWord

// On the shelf "Hard cover" and "Soft cover" (her ask), the stored value still "paperback".
const bookBindingWord=b=>b==="hardcover"?W.hardCover:b==="paperback"?W.softCover:"";
//@piece bookEditionWord

// An edition's binding in the catalogue search's own words, so the form's edition list matches it (her ask).
const bookEditionWord=b=>b==="hardcover"?W.hardcover:b==="paperback"?W.paperback:"";
//@piece bookIsbn

// The ISBN as typed: empty is allowed; otherwise a 10 or 13 with a valid check digit, kept as 13.
function bookIsbn(typed){
  const d=String(typed||"").toUpperCase().replace(/[^0-9X]/g,"");
  if(!d)return {isbn:""};
  const i=toIsbn13(d);
  return i?{isbn:i}:{bad:true};
}
//@piece BOOK_SELLERS

// Not words: the sellers she buys from most, first in the From list after "+ Add" (her decision); her own
// past sellers follow.
const BOOK_SELLERS=["Amazon","AbeBooks","Alibris"];
//@piece bookSellers

function bookSellers(books,current){
  const past=[...new Set((books||[]).map(b=>String(b.from||"").trim()).filter(Boolean))].filter(s=>!BOOK_SELLERS.includes(s)).sort((a,b)=>a.localeCompare(b));
  const all=[...BOOK_SELLERS,...past];
  return current&&!all.includes(current)?[...all,current]:all;
}
//@piece shelfBooks

// The shelf: every book not hidden whose card is in the ledger, those the Owned / All / Returned button shows (`show`),
// filtered by theme chips, in her sort.
// Bought: newest first; Price: cheapest first, by the total; Period: the front's Period sort (`periodCompare`), one copy.
// `rev` reverses. A missing date or price goes last either way.
function shelfBooks(books,rowsById,{sort,rev,themes,byArtist,show}){
  let b=(books||[]).filter(x=>!x.hidden&&rowsById.has(x.rowId)&&bookShows(x,show)).map(x=>({b:x,r:rowsById.get(x.rowId)}));
  if(themes&&themes.size)b=b.filter(x=>themeMatch(x.r,themes));
  const byTitle=(x,y)=>String(x.b.title).localeCompare(String(y.b.title));
  const dir=rev?-1:1;
  if(sort==="price")b.sort((x,y)=>{ const a=bookTotal(x.b),c=bookTotal(y.b); return (a===null)-(c===null)||dir*((a||0)-(c||0))||byTitle(x,y); });
  else if(sort==="period")b.sort((x,y)=>{ const a=PERIOD_RANK[periodOf(x.r,byArtist)]===undefined,c=PERIOD_RANK[periodOf(y.r,byArtist)]===undefined;
    return (a!==c?dir*(a?1:-1):(a?0:dir*periodCompare(x.r,y.r,byArtist)))
      ||String(x.b.rowId).localeCompare(String(y.b.rowId))||byTitle(x,y); });   // one exhibition's books side by side (her ask)
  else b.sort((x,y)=>(!x.b.date)-(!y.b.date)||dir*String(y.b.date||"").localeCompare(String(x.b.date||""))||byTitle(x,y));
  return b;
}
//@piece bookShows

// A book returned (`returned`, ticked on its card) is kept as a record (her decision; docs/library.md). The shelf's
// button: Owned shows the books she has, All those and the returned ones, Returned only those.
const bookShows=(b,show)=>show==="all"||(show==="returned")===!!b.returned;
//@piece SHELF_SHOWS

// Not words: the button's three settings, in the order a tap moves through them.
const SHELF_SHOWS=["owned","all","returned"];
//@piece acquiringAfter

// What a card becomes once its books change (her decision): any book she owns keeps it Acquired; an Acquired card
// left with only returned books becomes No, with none at all Wanted. A card not Acquired changes only when a book
// she owns comes onto it. null: unchanged.
function acquiringAfter(books,rowId,now){
  const mine=(books||[]).filter(x=>x.rowId===rowId&&!x.hidden);
  if(mine.some(x=>!x.returned))return now==="acquired"?null:"acquired";
  if(now!=="acquired")return null;
  return mine.length?"no":"yes";
}
//@piece markBookReturned

const markBookReturned=(books,id,on)=>(books||[]).map(x=>x.id!==id?x:on?{...x,returned:true}:(({returned,...rest})=>rest)(x));
//@piece markBookSave

// A book saved from the form: added, or put in place of the one with its id.
function markBookSave(books,book){
  const i=(books||[]).findIndex(x=>x.id===book.id);
  return i<0?[...(books||[]),book]:books.map(x=>x.id===book.id?book:x);
}
//@piece markBookDelete

const markBookDelete=(books,id)=>(books||[]).filter(x=>x.id!==id);
//@piece markBooksHidden

// A card no longer owned: its books are hidden, kept with every detail (her decision); owned again, they
// come back. A returned book is never hidden: it stays on the shelf as a record.
const markBooksHidden=(books,rowId,hide)=>(books||[]).map(x=>x.rowId!==rowId?x:hide?(x.returned?x:{...x,hidden:true}):(({hidden,...rest})=>rest)(x));
//@piece COVERS_COLL

// Covers are picture files in the page's own file storage; the store keeps one record per book, {asset: the file's
// id}, never the picture itself. Never in her ledger or its files (her decision).
const COVERS_COLL="covers";
//@piece coverSrc

// Not words: the address the page's file storage serves a file at.
const coverSrc=asset=>"/_blob/"+asset;
//@piece coversRead

// Every cover, {bookId: address}, and the records still holding a picture written out as text ({img}, before
// covers were files), to be moved; an empty read when the store cannot be read.
async function coversRead(){
  try{
    const l=await storeList(COVERS_COLL), shown={}, toMove=[];
    for(const d of l){ const v=d.data||{};
      if(v.asset)shown[d.id]=coverSrc(v.asset); else if(v.img){ shown[d.id]=v.img; toMove.push({id:d.id,img:v.img}); } }
    return {shown,toMove};
  }catch{ return {shown:{},toMove:[]}; }
}
//@piece coverWrite

// Her picture (a JPEG file) saved for a book: the file kept, its record pointed at it, the book's old file removed.
// Returns the new picture's address.
async function coverWrite(id,blob){
  const path=COVERS_COLL+"/"+id;
  const old=await storeRead(path).catch(()=>null);
  const asset=await fileUpload(blob);
  await storeWrite(path,{asset});
  const was=old&&old.exists&&old.data&&old.data.asset;
  if(was&&was!==asset)await fileDelete(was).catch(()=>{});
  return coverSrc(asset);
}
//@piece coversMove

// The covers still held as text turned back into their JPEG files and kept as files, one by one; returns
// {bookId: address} for those moved. A cover that fails stays as it was, to be tried at the next opening.
async function coversMove(toMove){
  const out={};
  for(const c of toMove||[]){
    try{ out[c.id]=await coverWrite(c.id,coverFileOf(c.img)); }catch{}
  }
  return out;
}
//@piece coverFileOf

// A picture written out as text (a data address) back into its file, byte for byte.
function coverFileOf(img){
  const m=/^data:([^;,]+);base64,(.*)$/.exec(String(img));
  if(!m)throw {code:"invalid_request"};
  const bin=atob(m[2]), bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return new Blob([bytes],{type:m[1]});
}
//@piece coverDelete

// A deleted book's cover: its file and its record.
async function coverDelete(id){
  try{
    const path=COVERS_COLL+"/"+id, old=await storeRead(path);
    if(old.exists&&old.data&&old.data.asset)await fileDelete(old.data.asset);
    await storeDelete(path);
  }catch{}
}
