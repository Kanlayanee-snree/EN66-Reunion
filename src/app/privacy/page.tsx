'use client';
import {useEffect,useState} from 'react';
import {localPlayer} from '@/features/registration/player-api';
import '../organizer/organizer.css';
import {privacySummary,privacyNoticeDraft} from '@/features/registration/privacy-notice';
export default function PlayerPrivacy(){
 const [eligible,setEligible]=useState(false),[busy,setBusy]=useState(true),[message,setMessage]=useState('กำลังตรวจสอบเซสชัน'),[notice,setNotice]=useState(privacyNoticeDraft);
 useEffect(()=>{let active=true;void localPlayer.session().then(s=>{if(active){setEligible(Boolean(s?.participant?.luckyDraw));if(s?.noticeText)setNotice(s.noticeText);setMessage(s?.registered?'ชื่อแสดงในเกมไม่ถูกกู้จากเซิร์ฟเวอร์ ข้อมูลการเล่นต่อใช้คุกกี้ของเบราว์เซอร์นี้':'ไม่มีข้อมูลรางวัลที่เรียกคืนได้ในเบราว์เซอร์นี้');}}).catch(()=>{if(active)setMessage('ยังตรวจสอบไม่ได้ กรุณาลองใหม่');}).finally(()=>{if(active)setBusy(false);});return()=>{active=false;};},[]);
 async function withdraw(){setBusy(true);try{await localPlayer.withdrawDraw();setEligible(false);setMessage('ยกเลิก Lucky Draw และลบชื่อ สาขา และเลขท้ายจากทะเบียนรางวัลแล้ว คำตอบวางแผนและการเล่นต่อยังคงอยู่');}catch{setMessage('ยังยกเลิกไม่ได้ กรุณาลองใหม่');}finally{setBusy(false);}}
 return <main className="organizer"><h1>ข้อมูลของคุณและ Lucky Draw</h1><p>ชื่อแสดงใช้เฉพาะในเกม หากคุณไม่ร่วม Lucky Draw จะไม่ส่งชื่อไปเซิร์ฟเวอร์ หลังรีเฟรชใช้คำเรียก “คุณ” แทนชื่อเดิม</p><p>{privacySummary}</p><details><summary>อ่านประกาศความเป็นส่วนตัวฉบับเต็ม</summary><p style={{whiteSpace:'pre-line'}}>{notice}</p></details><p role="status">{message}</p>{eligible&&<button disabled={busy} onClick={()=>void withdraw()}>ยกเลิก Lucky Draw และลบข้อมูลรางวัล</button>}<p><a href="/start">กลับเข้าเกม</a></p></main>;
}
