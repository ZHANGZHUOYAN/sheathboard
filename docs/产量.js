// 护套产量 · Scriptable 版
// 打开即读公司内网「护套产量报表」，按型号分组显示芯公里 / 皮长 / 平均芯数

const BASE_DEFAULT = "http://192.168.0.180:8000"
const API_PATH = "/cloud/discreteapi/sheathReport/sheathOutPut"
const TEMPLATE_URL = "https://zhangzhuoyan.github.io/sheathboard/app.html"
const TEMPLATE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<title>护套产量</title>
<style>
:root{
  --brand:#2E4FE0; --brand-soft:#E8EDFF; --bg:#F4F6FA; --card:#fff;
  --t1:#111C33; --t2:#6B7A99; --t3:#9AA6BF; --line:#E6EAF2;
  --hero1:#1B2A6B; --hero2:#3A5BE0;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;background:var(--bg);color:var(--t1);
  font-family:-apple-system,"PingFang SC","Helvetica Neue",Arial,sans-serif;
  -webkit-font-smoothing:antialiased}
body{padding-bottom:calc(64px + env(safe-area-inset-bottom))}
/* 顶部留白：避开 Scriptable 浮在网页上的 ✕ 和分享按钮 */
.wrap{max-width:520px;margin:0 auto;padding:88px 16px 0}

/* header */
.hd{display:flex;align-items:center;justify-content:space-between;padding-top:0}
.hd h1{font-size:24px;font-weight:700;margin:0;letter-spacing:.5px}
.hd .sub{font-size:11px;color:var(--t3);margin-top:3px}
.refresh{width:34px;height:34px;border-radius:17px;background:var(--brand-soft);
  display:flex;align-items:center;justify-content:center;border:0;color:var(--brand);font-size:16px;font-weight:600;
  touch-action:manipulation}
.refresh:active{opacity:.6}

/* chips */
.chips{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:14px 0 2px}
.chips .chip{width:100%;justify-content:center}
.chip{flex:0 0 auto;display:flex;align-items:center;gap:4px;padding:9px 15px;border-radius:999px;
  font-size:13.5px;font-weight:500;color:var(--t2);background:var(--card);font-family:inherit;cursor:pointer;
  border:.5px solid var(--line);box-shadow:0 1px 3px rgba(27,42,107,.04);white-space:nowrap;
  -webkit-appearance:none;touch-action:manipulation}
.chip .ico{font-size:11px}
.chip.on{background:var(--brand);color:#fff;border-color:transparent;
  font-weight:600;box-shadow:0 4px 10px rgba(27,42,107,.22)}

/* range line */
.rline{display:flex;align-items:center;justify-content:space-between;margin:6px 0 12px}
.rline .left{display:flex;align-items:center;gap:6px}
.rline .date{font-size:12px;color:var(--t2)}
.badge{font-size:10px;font-weight:600;color:#B26B00;background:#FFF4E0;border-radius:999px;padding:2px 7px}
.rline .right{font-size:12px;color:var(--t3)}

/* hero */
.hero{position:relative;overflow:hidden;border-radius:18px;padding:18px;color:#fff;
  background:linear-gradient(135deg,var(--hero1),var(--hero2));
  box-shadow:0 8px 20px rgba(46,79,224,.28)}
.hero .b1{position:absolute;width:190px;height:190px;border-radius:50%;background:rgba(255,255,255,.08);right:-95px;top:-70px}
.hero .b2{position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.06);right:-60px;bottom:-30px}
.hero .lab{font-size:13px;font-weight:500;color:rgba(255,255,255,.85);position:relative}
.hero .big{display:flex;align-items:baseline;gap:4px;margin-top:6px;position:relative}
.hero .big b{font-size:40px;font-weight:700;line-height:1.05;font-variant-numeric:tabular-nums}
.hero .big span{font-size:15px;font-weight:600;color:rgba(255,255,255,.92)}
.hero .foot{display:flex;align-items:baseline;gap:6px;margin-top:8px;position:relative;flex-wrap:wrap}
.hero .foot .k{font-size:11px;color:rgba(255,255,255,.65)}
.hero .foot .v{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.hero .foot .d{font-size:11px;color:rgba(255,255,255,.55)}

/* small cards */
.duo{display:flex;gap:12px;margin-top:12px}
.card{background:var(--card);border-radius:16px;border:.5px solid var(--line);
  box-shadow:0 4px 12px rgba(27,42,107,.06)}
.mini{flex:1;padding:14px}
.mini .t{font-size:12px;font-weight:500;color:var(--t2)}
.mini .n{display:flex;align-items:baseline;gap:3px;margin-top:5px}
.mini .n b{font-size:26px;font-weight:700;font-variant-numeric:tabular-nums}
.mini .n i{font-style:normal;font-size:12px;font-weight:500;color:var(--t3)}
.mini .s{font-size:11px;color:var(--brand);margin-top:3px}

/* model list */
.sec{margin-top:16px}
.sec-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.sec-hd h2{font-size:15px;font-weight:600;margin:0}
.sec-hd .cnt{font-size:12px;color:var(--t3)}
.sec-hd .sp{flex:1}
.sortbtn{display:flex;align-items:center;gap:3px;font-size:12px;font-weight:600;color:var(--brand);
  background:var(--brand-soft);border-radius:999px;padding:5px 10px;border:0}
.list{overflow:hidden}
.row{padding:11px 14px;border-top:.5px solid var(--line)}
.row:first-child{border-top:0}
.row .l1{display:flex;align-items:baseline;gap:8px}
.row .name{font-size:14px;font-weight:600;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row .val{font-size:15px;font-weight:700;color:var(--brand);font-variant-numeric:tabular-nums}
.row .unit{font-size:10px;font-weight:500;color:var(--t3)}
.row .l2{display:flex;gap:10px;font-size:11px;color:var(--t2);margin-top:5px}
.bar{height:5px;border-radius:3px;background:#EDF1F9;margin-top:7px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:3px;background:var(--brand)}

/* more tab */
.more{padding-top:10px}
.more .card{padding:14px;margin-bottom:12px}
.more h3{font-size:13px;font-weight:600;margin:0 0 8px}
.more p{font-size:12px;line-height:1.7;color:var(--t2);margin:0}
.more .kv{display:flex;justify-content:space-between;font-size:12px;color:var(--t2)}
.more input{width:100%;font-size:14px;padding:11px 12px;border-radius:12px;border:0;background:#fff;
  box-shadow:0 0 0 .5px var(--line);color:var(--t1)}
.more .btns{display:flex;gap:8px;margin-top:10px}
.more .btns button{flex:1;padding:11px;border-radius:11px;border:0;font-size:14px;font-weight:600}
.more .save{background:var(--brand);color:#fff}
.more .test{background:var(--brand-soft);color:var(--brand)}

/* tabbar */
.tabbar{position:fixed;left:0;right:0;bottom:0;display:flex;background:rgba(255,255,255,.96);
  backdrop-filter:blur(10px);border-top:.5px solid var(--line);padding-bottom:env(safe-area-inset-bottom);z-index:30}
.tabbar button{flex:1;border:0;background:none;padding:8px 0 7px;display:flex;flex-direction:column;touch-action:manipulation;
  align-items:center;gap:3px;color:var(--t3);font-size:10px;font-weight:500}
.tabbar button.on{color:var(--brand)}
.tabbar .ti{font-size:19px;line-height:1}

/* sheet */
.mask{position:fixed;inset:0;background:rgba(17,28,51,.35);display:none;z-index:40}
.mask.on{display:block}
.sheet{position:fixed;left:0;right:0;bottom:0;display:none;background:var(--bg);border-radius:20px 20px 0 0;
  padding:14px 16px calc(18px + env(safe-area-inset-bottom));z-index:41;
  box-shadow:0 -8px 30px rgba(17,28,51,.18)}
.sheet.on{display:block}
.sheet .sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.sheet .sh span{font-size:16px;font-weight:600}
.sheet .sh button{border:0;background:none;font-size:15px;color:var(--t2);padding:4px}
.sheet .sh .ok{color:var(--brand);font-weight:600}
.drow{display:flex;align-items:center;justify-content:space-between;background:#fff;border-radius:12px;
  padding:11px 14px;margin-bottom:10px;box-shadow:0 0 0 .5px var(--line)}
.drow label{font-size:14px;color:var(--t2)}
.drow input{border:0;background:none;font-size:15px;color:var(--t1);text-align:right;font-family:inherit}
.quicks{display:flex;gap:8px;margin-top:2px}
.quicks button{flex:1;border:0;background:var(--brand-soft);color:var(--brand);font-size:13px;font-weight:500;
  padding:10px;border-radius:11px}
.tip{font-size:11px;color:var(--t3);margin-top:14px;text-align:center}

/* loading / empty */
.state{text-align:center;padding:80px 0;color:var(--t2);font-size:13px}
.loading{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(82px + env(safe-area-inset-bottom));
  display:none;align-items:center;gap:8px;z-index:25;background:rgba(17,28,51,.86);color:#fff;
  font-size:12px;font-weight:500;padding:9px 15px;border-radius:999px;box-shadow:0 6px 18px rgba(17,28,51,.28)}
.loading.on{display:flex}
.spin{width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:s .8s linear infinite}
@keyframes s{to{transform:rotate(360deg)}}
</style>
</head>
<body>
<div class="loading" id="loading"><div class="spin"></div><span>取数中…</span></div>

<div class="wrap" id="pageMain">
  <div class="hd">
    <div>
      <h1>护套产量</h1>
      <div class="sub">SPL 外护生产汇总</div>
    </div>
  </div>

  <div class="chips" id="chips"></div>

  <div class="rline">
    <div class="left">
      <span class="date" id="rangeDate"></span>
      <span class="badge" id="offlineBadge" style="display:none">离线缓存</span>
    </div>
    <button class="refresh" id="btnRefresh" title="刷新">↻</button>
  </div>

  <div id="content"></div>
</div>

<div class="wrap more" id="pageMore" style="display:none">
  <div class="card">
    <h3>服务器地址</h3>
    <input id="baseInput" value="">
    <div class="btns">
      <button class="save" id="btnSaveBase">保存</button>
      <button class="test" id="btnTest">测试连接</button>
    </div>
    <p id="testResult" style="margin-top:10px"></p>
  </div>
  <div class="card">
    <h3>说明</h3>
    <p>· 数据来自公司内网「护套产量报表」，手机需要连公司 WiFi 才能取数。<br>
       · 不在公司时显示上次查询到的数据，并标注「离线缓存」。<br>
       · 只读取数据，不会改动报表里的任何内容。</p>
  </div>
  <div class="card">
    <div class="kv"><span>版本</span><span id="verText">1.0</span></div>
    <div class="kv" style="margin-top:6px"><span>数据更新时间</span><span id="updText">—</span></div>
  </div>
</div>

<div class="tabbar">
  <button class="on" id="tab1">
    <span class="ti"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="currentColor"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" opacity=".45"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" opacity=".45"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor"/></svg></span>
    <span>产量</span></button>
  <button id="tab2">
    <span class="ti"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></span>
    <span>更多</span></button>
</div>

<div class="mask" id="mask"></div>
<div class="sheet" id="sheet">
  <div class="sh">
    <button id="shCancel">取消</button>
    <span>自定义时间</span>
    <button class="ok" id="shOk">确定</button>
  </div>
  <div class="drow"><label>开始日期</label><input type="date" id="dStart"></div>
  <div class="drow"><label>结束日期</label><input type="date" id="dEnd"></div>
  <div class="quicks">
    <button data-q="7">近7天</button>
    <button data-q="30">近30天</button>
    <button data-q="year">今年</button>
  </div>
  <div class="tip">选好起止日期后点「确定」，自动查询该时间段</div>
</div>

<script>
window.__APP__ = /*DATA*/ null;

(function(){
  var APP = window.__APP__;
  var state = {key: APP.presets[0].key, sortCore: true, base: APP.base};

  function fmtNum(v, d){
    d = (d===undefined)?0:d;
    var s = (+v||0).toFixed(d);
    var p = s.split('.');
    p[0] = p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');
    return p.join('.');
  }
  function coreMain(km){
    return {v:(km/10000).toFixed(2), u:'万芯公里'};
  }
  function coreSub(km){
    if (km >= 10000) return (km/10000).toFixed(2)+' 万芯公里';
    return fmtNum(km,0)+' 芯公里';
  }
  function sum(list, f){ var s=0; for(var i=0;i<list.length;i++) s+=f(list[i]); return s; }

  function preset(key){
    for (var i=0;i<APP.presets.length;i++) if (APP.presets[i].key===key) return APP.presets[i];
    return null;
  }

  function renderChips(){
    var h='';
    for (var i=0;i<APP.presets.length;i++){
      var p=APP.presets[i];
      var cls = (p.key===state.key)?'chip on':'chip';
      var ico = (p.key==='custom')?'<span class="ico"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" style="vertical-align:-1px"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>':'';
      h += '<button type="button" class="'+cls+'" onclick="__chip(\\''+p.key+'\\')">'+ico+p.title+'</button>';
    }
    document.getElementById('chips').innerHTML = h;
  }

  window.__chip = function(key){
    if (key === 'custom'){ openSheet(); return; }
    var p = preset(key);
    if (!APP.data[key] && p && p.start){
      fetchRange(p.start, p.end, key);
      return;
    }
    state.key = key;
    renderAll();
  };

  function fmtDT(s){ return s.slice(0,10).replace(/-/g,'/') + ' ' + s.slice(11,16); }
  function fmtDTend(s, startStr){
    var sameYear = s.slice(0,4) === startStr.slice(0,4);
    var dp = sameYear ? s.slice(5,10).replace('-','/') : s.slice(0,10).replace(/-/g,'/');
    return dp + ' ' + s.slice(11,16);
  }
  function renderDate(){
    var p = preset(state.key);
    var d = APP.data[state.key];
    var el = document.getElementById('rangeDate');
    if (d && d.startText) el.textContent = d.startText + ' — ' + d.endText;
    else if (p && p.start) el.textContent = fmtDT(p.start) + ' — ' + fmtDTend(p.end, p.start);
    else el.textContent = '';
    document.getElementById('offlineBadge').style.display = APP.offline ? '' : 'none';
  }

  function renderContent(){
    var d = APP.data[state.key];
    var box = document.getElementById('content');
    if (!d || !d.models || !d.models.length){
      box.innerHTML = '<div class="state">这个时间段没有产量记录</div>';
      return;
    }
    var core = sum(d.models, function(x){return x[1];});
    var len  = sum(d.models, function(x){return x[2];});
    var reels= sum(d.models, function(x){return x[3];});
    var avgCore = len>0 ? core/len : 0;
    var m = coreMain(core);
    var days = d.days||1;
    var daysTxt = (Math.abs(days-Math.round(days))<0.05) ? String(Math.round(days)) : days.toFixed(1);

    var sorted = d.models.slice().sort(function(a,b){ return state.sortCore ? b[1]-a[1] : b[2]-a[2]; });
    var maxv = state.sortCore ? sorted[0][1] : sorted[0][2];
    if (!maxv) maxv = 1;

    var rows='';
    for (var i=0;i<sorted.length;i++){
      var it=sorted[i];
      var v = state.sortCore ? it[1] : it[2];
      var ratio = Math.max(0.02, Math.min(1, v/maxv));
      var vTxt = state.sortCore ? fmtNum(it[1],1) : fmtNum(it[2],2);
      var uTxt = state.sortCore ? '芯公里' : 'km';
      rows += '<div class="row">'
        + '<div class="l1"><span class="name">'+it[0]+'</span>'
        + '<span class="val">'+vTxt+'</span><span class="unit">'+uTxt+'</span></div>'
        + '<div class="l2"><span>皮长 '+fmtNum(it[2],2)+' km</span><span>盘数 '+fmtNum(it[3],0)+'</span></div>'
        + '<div class="bar"><i style="width:'+(ratio*100).toFixed(1)+'%"></i></div>'
        + '</div>';
    }

    box.innerHTML =
      '<div class="hero">'
      + '<div class="b1"></div><div class="b2"></div>'
      + '<div class="lab">芯公里总计</div>'
      + '<div class="big"><b>'+m.v+'</b><span>'+m.u+'</span></div>'
      + '<div class="foot"><span class="k">日均</span><span class="v">'+coreSub(core/days)+'</span>'
      + '<span class="d">· 共 '+days+' 天</span></div>'
      + '</div>'
      + '<div class="duo">'
      + '  <div class="card mini"><div class="t">皮长总计</div>'
      + '    <div class="n"><b>'+fmtNum(len,0)+'</b><i>km</i></div>'
      + '    <div class="s">日均 '+fmtNum(len/days,0)+' km</div></div>'
      + '  <div class="card mini"><div class="t">平均芯数</div>'
      + '    <div class="n"><b>'+avgCore.toFixed(1)+'</b><i>芯</i></div>'
      + '    <div class="s">共 '+fmtNum(reels,0)+' 盘</div></div>'
      + '</div>'
      + '<div class="sec">'
      + '  <div class="sec-hd"><h2>按型号</h2><span class="cnt">'+d.models.length+' 种</span><span class="sp"></span>'
      + '    <button class="sortbtn" id="btnSort">'+(state.sortCore?'芯公里':'皮长')+' ↓</button></div>'
      + '  <div class="card list">'+rows+'</div>'
      + '</div>';

    var sb=document.getElementById('btnSort');
    if (sb) sb.onclick=function(){ state.sortCore=!state.sortCore; renderContent(); };
  }

  function renderAll(){ renderChips(); renderDate(); renderContent(); }

  document.getElementById('tab1').onclick = function(){
    document.getElementById('pageMain').style.display='';
    document.getElementById('pageMore').style.display='none';
    this.classList.add('on'); document.getElementById('tab2').classList.remove('on');
    document.getElementById('btnRefresh').style.display='';
  };
  document.getElementById('tab2').onclick = function(){
    document.getElementById('pageMain').style.display='none';
    document.getElementById('pageMore').style.display='';
    this.classList.add('on'); document.getElementById('tab1').classList.remove('on');
  };

  // 刷新：重新拉当前区间
  document.getElementById('btnRefresh').onclick = function(){ reloadCurrent(); };

  function openSheet(){
    var d = APP.data[state.key];
    var s = document.getElementById('dStart'), e = document.getElementById('dEnd');
    if (d && d.s){ s.value = d.s.slice(0,10); e.value = d.e.slice(0,10); }
    document.getElementById('mask').classList.add('on');
    document.getElementById('sheet').classList.add('on');
  }
  function closeSheet(){
    document.getElementById('mask').classList.remove('on');
    document.getElementById('sheet').classList.remove('on');
  }
  document.getElementById('mask').onclick = closeSheet;
  document.getElementById('shCancel').onclick = closeSheet;
  document.querySelectorAll('.quicks button').forEach(function(b){
    b.onclick = function(){
      var q = b.getAttribute('data-q');
      var today = new Date();
      var s = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      if (q==='year'){ s = new Date(today.getFullYear(),0,1); }
      else { s = new Date(s.getTime() - (parseInt(q)-1)*86400000); }
      document.getElementById('dStart').value = ymd(s);
      document.getElementById('dEnd').value = ymd(today);
    };
  });

  function ymd(d){
    var m = d.getMonth()+1, day = d.getDate();
    return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(day<10?'0':'')+day;
  }
  function dmy(d){ return d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate()); }
  function pad(n){ return n<10?('0'+n):(''+n); }

  function fetchRange(s, e, key){
    var bridge = (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.sheathQuery);
    document.getElementById('loading').classList.add('on');
    if (bridge){
      window.webkit.messageHandlers.sheathQuery.postMessage({s:s, e:e, key:key});
      return;
    }
    var url = state.base.replace(/\\/+$/,'') + '/cloud/discreteapi/sheathReport/sheathOutPut';
    var body = 'method=searchInfo'
      + '&startTime=' + encodeURIComponent(s)
      + '&endTime=' + encodeURIComponent(e)
      + '&cProdCodeStr=&cProdModelStr=&orderNum=&splIds=';
    fetch(url, {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:body})
      .then(function(r){ return r.json(); })
      .then(function(j){
        if (j.code !== 200) throw new Error(j.msg||'查询失败');
        applyRange({ok:true, s:s, e:e, key:key, days:spanDays(s,e), models:aggregate(j.data||[])});
      })
      .catch(function(err){
        applyRange({ok:false, msg:err.message});
      });
  }

  function applyRange(res){
    document.getElementById('loading').classList.remove('on');
    if (!res || !res.ok){
      alert('查询失败：' + ((res && res.msg) ? res.msg : '未知错误') + '\\n请确认手机已连公司 WiFi');
      return;
    }
    var ps = preset(res.key);
    if (ps){ ps.start = res.s; ps.end = res.e; }
    APP.data[res.key] = {
      s: res.s, e: res.e,
      startText: fmtDT(res.s), endText: fmtDTend(res.e, res.s),
      days: res.days, models: res.models
    };
    state.key = res.key;
    renderAll();
  }
  window.__applyRange = applyRange;

  document.getElementById('shOk').onclick = function(){
    var s = document.getElementById('dStart').value, e = document.getElementById('dEnd').value;
    if (!s || !e) return;
    if (s > e){ var t=s; s=e; e=t; }
    closeSheet();
    fetchRange(s + ' 08:00:00', nextDayStr(e) + ' 08:00:00', 'custom');
  };

  function nextDayStr(dstr){
    var d = new Date(dstr.replace(/-/g,'/') + ' 12:00:00');
    d.setDate(d.getDate()+1);
    return ymd(d);
  }

  function aggregate(rows){
    var map = {}, order = [];
    for (var i=0;i<rows.length;i++){
      var r = rows[i];
      var name = (r.cprodmodel||'').trim() || '未标注型号';
      if (!map[name]){ map[name]=[name,0,0,0]; order.push(name); }
      map[name][1] += (+r.nxskm||0)/1000;
      map[name][2] += (+r.nlengthcable||0)/1000;
      map[name][3] += (+r.nps||0);
    }
    return order.map(function(k){ return map[k]; });
  }

  function spanDays(s,e){
    var a=new Date(s.replace(/-/g,'/')).getTime(), b=new Date(e.replace(/-/g,'/')).getTime();
    var d=(b-a)/86400000;
    if (!(d>0.02)) d=0.02;
    return Math.round(d*100)/100;
  }

  function reloadCurrent(){
    var d = APP.data[state.key];
    if (d && d.s && d.e){ fetchRange(d.s, d.e, state.key); return; }
    var p = preset(state.key);
    if (p && p.start) fetchRange(p.start, p.end, state.key);
  }

  // 更多页
  document.getElementById('baseInput').value = state.base;
  document.getElementById('updText').textContent = APP.updated || '—';
  document.getElementById('btnSaveBase').onclick = function(){
    var v = document.getElementById('baseInput').value.trim() || 'http://192.168.0.180:8000';
    state.base = v;
    document.getElementById('testResult').textContent = '已保存，回到「产量」页刷新即可。';
  };
  document.getElementById('btnTest').onclick = function(){
    var v = document.getElementById('baseInput').value.trim() || 'http://192.168.0.180:8000';
    var today = new Date(); var s = ymd(today);
    var url = v.replace(/\\/+$/,'') + '/cloud/discreteapi/sheathReport/sheathOutPut';
    var body = 'method=searchInfo&startTime=' + encodeURIComponent(s+' 00:00:00') + '&endTime=' + encodeURIComponent(s+' 23:59:59') + '&cProdCodeStr=&cProdModelStr=&orderNum=&splIds=';
    document.getElementById('testResult').textContent = '测试中…';
    fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body})
      .then(function(r){return r.json();})
      .then(function(j){ document.getElementById('testResult').textContent = '连接正常，今日读到 ' + ((j.data||[]).length) + ' 条记录。'; })
      .catch(function(e){ document.getElementById('testResult').textContent = '连接失败：' + e.message; });
  };

  renderAll();
})();
</script>
</body>
</html>
`

function tplCacheFile() {
  const fm = FileManager.local()
  return fm.joinPath(fm.documentsDirectory(), "sheathboard_tpl_v2.html")
}

function readTplCache() {
  try {
    const fm = FileManager.local()
    const p = tplCacheFile()
    if (!fm.fileExists(p)) return null
    const t = fm.readString(p)
    if (t && t.indexOf("/*DATA*/ null") >= 0) return t
  } catch (err) {}
  return null
}

function writeTplCache(t) {
  try { FileManager.local().writeString(tplCacheFile(), t) } catch (err) {}
}

async function fetchRemoteTemplate() {
  try {
    const req = new Request(TEMPLATE_URL + "?t=" + Date.now())
    req.timeoutInterval = 4
    const t = await req.loadString()
    if (t && t.indexOf("window.__APP__") >= 0 && t.indexOf("/*DATA*/ null") >= 0) return t
  } catch (err) {}
  return null
}

// 有缓存就先秒开（后台再悄悄更新缓存），没缓存才等线上模板
async function loadTemplate() {
  const cached = readTplCache()
  if (cached) {
    fetchRemoteTemplate().then(function (t) { if (t) writeTplCache(t) })
    return cached
  }
  const remote = await fetchRemoteTemplate()
  if (remote) { writeTplCache(remote); return remote }
  return TEMPLATE
}

function pad2(n) { return n < 10 ? "0" + n : "" + n }
function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) }
function slash(s) { return s.replace(/-/g, "/") }
function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()) }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n) }

function ymdhms(d) {
  return ymd(d) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds())
}

// 口径与报表页「快捷选择」完全一致：班次按 08:00 起算，本周/上周按周日为周首
function buildRanges(now) {
  const d = function (n) { return ymd(addDays(now, n)) }
  const weekStart = addDays(now, -now.getDay())            // 0=周日
  const lastWeekStart = addDays(weekStart, -7)
  const lastWeekEnd = addDays(weekStart, -1)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd = addDays(monthStart, -1)
  const nowStr = ymdhms(now)

  return [
    { key: "today",      title: "今日",   s: d(0) + " 08:00:00",  e: nowStr },
    { key: "yesterday",  title: "昨日",   s: d(-1) + " 08:00:00", e: d(0) + " 08:00:00" },
    { key: "dayBefore",  title: "前日",   s: d(-2) + " 08:00:00", e: d(-1) + " 08:00:00" },
    { key: "dayBefore2", title: "上前日", s: d(-3) + " 08:00:00", e: d(-2) + " 08:00:00" },
    { key: "thisWeek",   title: "本周",   s: ymd(weekStart) + " 08:00:00", e: nowStr },
    { key: "lastWeek",   title: "上周",   s: ymd(lastWeekStart) + " 00:00:00", e: ymd(lastWeekEnd) + " 23:59:59" },
    { key: "thisMonth",  title: "本月",   s: ymd(monthStart) + " 00:00:00", e: nowStr },
    { key: "lastMonth",  title: "上月",   s: ymd(lastMonthStart) + " 00:00:00", e: ymd(lastMonthEnd) + " 23:59:59" },
    { key: "custom",     title: "自定义", s: d(-1) + " 08:00:00", e: nowStr }
  ]
}

function spanDays(s, e) {
  const a = new Date(s.replace(/-/g, "/")).getTime()
  const b = new Date(e.replace(/-/g, "/")).getTime()
  let d = (b - a) / 86400000
  if (!(d > 0.02)) d = 0.02
  return Math.round(d * 100) / 100
}

function textStart(s) {
  return s.slice(0, 10).replace(/-/g, "/") + " " + s.slice(11, 16)
}

function textEnd(s, startStr) {
  const sameYear = s.slice(0, 4) === startStr.slice(0, 4)
  const datePart = sameYear ? s.slice(5, 10).replace("-", "/") : s.slice(0, 10).replace(/-/g, "/")
  return datePart + " " + s.slice(11, 16)
}

async function fetchRows(base, s, e) {
  const req = new Request(base + API_PATH)
  req.method = "POST"
  req.headers = { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" }
  req.timeoutInterval = 15
  req.body = "method=searchInfo"
    + "&startTime=" + encodeURIComponent(s)
    + "&endTime=" + encodeURIComponent(e)
    + "&cProdCodeStr=&cProdModelStr=&orderNum=&splIds="
  const json = await req.loadJSON()
  if (!json || Number(json.code) !== 200) {
    throw new Error((json && json.msg) ? json.msg : "查询失败")
  }
  return json.data || []
}
function aggregate(rows) {
  const map = {}
  const order = []
  for (const r of rows) {
    let name = (r.cprodmodel || "").trim()
    if (!name) name = "未标注型号"
    if (!map[name]) { map[name] = [name, 0, 0, 0]; order.push(name) }
    map[name][1] += (Number(r.nxskm) || 0) / 1000
    map[name][2] += (Number(r.nlengthcable) || 0) / 1000
    map[name][3] += (Number(r.nps) || 0)
  }
  return order.map(function (k) {
    const v = map[k]
    return [v[0], Math.round(v[1] * 1000) / 1000, Math.round(v[2] * 1000) / 1000, Math.round(v[3])]
  })
}

function daysBetween(s, e) {
  const a = startOfDay(s).getTime()
  const b = startOfDay(e).getTime()
  const d = Math.round((b - a) / 86400000) + 1
  return d > 0 ? d : 1
}

function cachePath() {
  const fm = FileManager.local()
  return fm.joinPath(fm.documentsDirectory(), "sheathboard_cache_v2.json")
}

function readCache() {
  try {
    const fm = FileManager.local()
    const p = cachePath()
    if (!fm.fileExists(p)) return null
    return JSON.parse(fm.readString(p))
  } catch (err) { return null }
}

function writeCache(app) {
  try {
    const fm = FileManager.local()
    fm.writeString(cachePath(), JSON.stringify(app))
  } catch (err) {}
}

async function buildData() {
  const base = BASE_DEFAULT
  const now = new Date()
  const ranges = buildRanges(now)
  const presets = ranges.map(function (r) {
    return { key: r.key, title: r.title, start: r.s, end: r.e }
  })

  const settled = await Promise.all(ranges.map(function (r) {
    return fetchRows(base, r.s, r.e).then(function (rows) {
      return { key: r.key, rows: rows }
    }).catch(function () { return { key: r.key, rows: null } })
  }))

  const data = {}
  let failed = 0
  for (let i = 0; i < settled.length; i++) {
    const r = ranges[i]
    const got = settled[i]
    if (!got.rows) { failed++; continue }
    data[r.key] = {
      s: r.s,
      e: r.e,
      startText: textStart(r.s),
      endText: textEnd(r.e, r.s),
      days: spanDays(r.s, r.e),
      models: aggregate(got.rows)
    }
  }

  const app = {
    presets: presets,
    data: data,
    base: base,
    updated: slash(ymd(new Date())) + " " + pad2(new Date().getHours()) + ":" + pad2(new Date().getMinutes()),
    offline: false
  }

  if (failed === ranges.length) {
    const cached = readCache()
    if (cached) {
      cached.offline = true
      return cached
    }
    throw new Error("连不上公司服务器，请确认已连公司 WiFi")
  } else {
    writeCache(app)
  }
  return app
}

async function main() {
  const tplPromise = loadTemplate()
  let app
  try {
    app = await buildData()
  } catch (err) {
    const cached = readCache()
    if (cached) {
      cached.offline = true
      app = cached
    } else {
      const a = new Alert()
      a.title = "读不到数据"
      a.message = err.message
      a.addAction("知道了")
      await a.present()
      return
    }
  }

  const tpl = await tplPromise
  const html = tpl.replace("/*DATA*/ null", function () { return JSON.stringify(app) })
  const wv = new WebView()

  try {
    wv.addMessageHandler("sheathQuery", async function (msg) {
    let q = msg
    if (typeof msg === "string") {
      try { q = JSON.parse(msg) } catch (err) { q = null }
    }
    let res
    try {
      if (!q || !q.s || !q.e) throw new Error("日期不完整")
      const rows = await fetchRows(BASE_DEFAULT, q.s, q.e)
      res = {
        ok: true, s: q.s, e: q.e, key: q.key || "custom",
        days: spanDays(q.s, q.e),
        models: aggregate(rows)
      }
    } catch (err) {
      res = { ok: false, msg: String((err && err.message) ? err.message : err) }
    }
    try {
      await wv.evaluateJavaScript("window.__applyRange && window.__applyRange(" + JSON.stringify(res) + ")")
    } catch (err) {}
    })
  } catch (err) {}

  await wv.loadHTML(html)
  await wv.present(true)
}

await main()
Script.complete()
