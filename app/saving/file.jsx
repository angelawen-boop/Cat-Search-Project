//@ Handing her a file (Save, Cloud Saves downloads); save and snapshot names.
//@piece offerFile


// HANDING HER A FILE — the two routes, in order, and what each can know.
//   1. The runtime's own file handoff: asks her, then SAVES or REJECTS.
//      Resolves "runtime"; a rejection throws its own error.
//   2. An ordinary browser download: cannot tell arrived from cancelled.
//      Resolves "browser"; if even starting it fails, throws {route:"browser"}.
// Save's file and Cloud Saves' downloads both come through here.
async function offerFile(filename,data){
  let dl=null;
  try{
    if(typeof window!=="undefined"&&window.claude&&typeof window.claude.use==="function"){
      dl=await window.claude.use("downloads");
    }
  }catch{ dl=null; }   // unavailable is not a failure — fall through to 2.
  if(dl&&typeof dl.save==="function"){ await dl.save({filename,data}); return "runtime"; }
  try{
    const blob=new Blob([data],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;a.download=filename;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    return "browser";
  }catch(e){ throw {route:"browser",cause:e}; }
}
//@piece LEDGER_PREFIX


const LEDGER_PREFIX="art-watch-ledger-";
//@piece saveDescription

// The description typed in the Save panel, as the file keeps it: trimmed, at most 80 characters.
const saveDescription=typed=>String(typed||"").trim().slice(0,80);
//@piece ledgerFileName

// A saved ledger's file name: one rule for the Save panel's preview and for Save itself. `at` is the
// moment (now when none).
function ledgerFileName(typed,at){ const slug=labelSlug(saveDescription(typed)); return LEDGER_PREFIX+localStamp(at)+(slug?"-"+slug:"")+".json"; }
//@piece labelSlug


// Local 24hr timestamp (browser's timezone), e.g. 2026-08-23-2230 = 10:30pm local.
// A description, as it goes into a file name: lower case, words joined by hyphens.
function labelSlug(label){return String(label||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40);}
//@piece rollbackSafetyLabel

// The label of the safety copy kept before a roll-back to the save made at `at`.
function rollbackSafetyLabel(at){return say(W.safetyBeforeRollbackTo,{when:localReadable(at)});}
//@piece snapTitle

// A cloud save's name in the list (her wording): a Save's copy 'Export: "description"';
// a safety copy, its own label. Older labels are renamed on screen, never in the store.
function snapTitle(s,all){
  if(!s)return "";
  if(s.kind!=="safety")return s.label?say(W.exportLabel,{label:s.label}):W.export;
  const l=String(s.label||"");
  // Roll-back copies name the save by its time (her ask; CL-T1–3). Older copies stored
  // only the target's name; its time is read off the one earlier save carrying that name
  // — two or none, the name as before.
  const m=l.match(/^Before rolling back to (.*)$/);
  if(m){
    const was=m[1].replace(/^Cloud copy before /,say(W.safetySnapshotBefore,{what:""}));
    const hits=(all||[]).filter(o=>o&&o!==s&&o.at<s.at&&snapTitle(o)===was);
    return hits.length===1?rollbackSafetyLabel(hits[0].at)
      :say(W.safetyBeforeRollbackNamed,{was});
  }
  return l.replace(/^Cloud copy before /,say(W.safetySnapshotBefore,{what:""})).replace(/^(Safety snapshot before roll-back to )(?!snapshot of )/,"$1"+W.snapshotOf)||W.safetySnapshot;
}
//@piece loadQuestion

// Confirm-before-replace: Import and Reset can wipe the screen in one tap, so
// they ask first WHENEVER there is unsaved work showing. The question to ask before Loading
// a file, or null when the screen may go straight to the file picker.
function loadQuestion(rowsCount,dirty,cloudNotSaving){
  if(rowsCount>0&&dirty&&cloudNotSaving)return W.loadQuestion;
  return null;
}
//@piece resetQuestion

// Reset to Seed always asks while a ledger is on screen (her decision): the question to ask,
// or null when nothing is on screen and Reset may go straight ahead.
function resetQuestion(rowsCount,dirty,cloudNotSaving){
  if(rowsCount>0&&dirty&&cloudNotSaving)return W.resetQuestionUnsaved;
  if(rowsCount>0)return W.resetQuestion;
  return null;
}
//@piece readLedgerFile

// Load's job: read the text of a ledger backup file. Hands back {error} with the sentence to show,
// or the rows, the quarantine that came with them, the last run, the Library's books (null from a file
// saved before the Library), and the two sentences about it
// (note: the screen's line when no cloud safety copy spoke first; debug: the debug line).
function readLedgerFile(text){
  let d;
  try{d=JSON.parse(text);}catch{return {error:W.fileUnreadable};}
  if(!(d&&Array.isArray(d.rows)))return {error:W.fileNoLedger};
  const rows=d.rows.map(r=>({...r,watching:r.watching||false})),ignored=Array.isArray(d.ignored)?d.ignored:[];
  return {rows,ignored,lastRun:d.lastRun||null,books:Array.isArray(d.books)?d.books:null,
    note:say(W.loadedNote,{n:d.rows.length}),
    debug:say(W.loadedDebug,{n:d.rows.length})};
}
