// 光纤对账 · Scriptable 版
// 打开即读公司内网「采购光纤对账」：订单需求 / 计划排产 / 已采购 / 已到货 / 在库 / 用量 + 周期汇总

const BASE_DEFAULT = "http://192.168.0.180:8000"
const P_REPORT = "/cloud/erp/purchase/fiber-reconcile/report?year="
const P_STOCK = "/cloud/erp/purchase/fiber-reconcile/stock"
const P_USAGE = "/cloud/erp/purchase/fiber-reconcile/usage?year="
const P_TOKEN = "/cloud/auth/oauth/token"

const TEMPLATE_URL = "https://zhangzhuoyan.github.io/sheathboard/fiberapp.html"
const TEMPLATE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>光纤对账</title>
<style>
  :root{
    --indigo:#2E4FE0; --ink:#101828; --sub:#5A6478; --line:#E6EAF4; --bg:#F4F6FC;
    --hero1:#1B2A6B; --hero2:#3A5BE0;
    --green:#12835A; --red:#C0392B; --orange:#B4690E; --purple:#6B3FD4; --cyan:#0E7490;
  }
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html,body{margin:0;padding:0;background:var(--bg);color:var(--ink);
    font-family:-apple-system,"PingFang SC","Helvetica Neue",Arial,sans-serif;}
  .wrap{max-width:520px;margin:0 auto;padding:88px 14px 86px;}
  .top{display:flex;align-items:flex-end;gap:8px;margin-bottom:12px}
  .title{font-size:26px;font-weight:800;letter-spacing:.5px;line-height:1.15}
  .subtitle{font-size:11px;color:var(--sub);margin-top:4px;letter-spacing:.3px}
  .top .sp{flex:1}
  .iconbtn{width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:#fff;
    color:var(--indigo);font-size:15px;display:flex;align-items:center;justify-content:center;
    touch-action:manipulation;cursor:pointer;padding:0}
  /* 年份 / 粒度 */
  .years{display:flex;gap:8px;margin-bottom:8px}
  .years button{flex:1;height:32px;border-radius:10px;border:1px solid var(--line);background:#fff;
    color:var(--sub);font-size:13px;font-weight:600;touch-action:manipulation;cursor:pointer}
  .years button.on{background:var(--indigo);border-color:var(--indigo);color:#fff}
  .modes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}
  .modes button{height:34px;border-radius:10px;border:1px solid var(--line);background:#fff;
    color:var(--sub);font-size:13px;font-weight:600;touch-action:manipulation;cursor:pointer}
  .modes button.on{background:var(--indigo);border-color:var(--indigo);color:#fff}
  .rangebar{display:flex;align-items:center;gap:6px;margin:2px 2px 10px;font-size:11px;color:var(--sub)}
  .rangebar .sp{flex:1}
  .badge{font-size:10px;padding:2px 7px;border-radius:999px;background:#E8EDFF;color:var(--indigo);font-weight:600}
  .badge.warn{background:#FFF3E0;color:#B4690E}
  /* hero */
  .hero{position:relative;overflow:hidden;border-radius:18px;padding:16px 18px;color:#fff;
    background:linear-gradient(135deg,var(--hero1),var(--hero2));box-shadow:0 8px 20px rgba(27,42,107,.18)}
  .hero .b1{position:absolute;width:190px;height:190px;border-radius:50%;background:rgba(255,255,255,.08);right:-95px;top:-70px}
  .hero .b2{position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.06);right:-60px;bottom:-30px}
  .hero .lab{font-size:12.5px;color:rgba(255,255,255,.85);position:relative}
  .hero .big{display:flex;align-items:baseline;gap:5px;margin-top:4px;position:relative}
  .hero .big b{font-size:38px;font-weight:800;line-height:1.05;font-variant-numeric:tabular-nums}
  .hero .big span{font-size:14px;font-weight:600;color:rgba(255,255,255,.92)}
  .hero .foot{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;font-size:11.5px;position:relative;color:rgba(255,255,255,.9)}
  .hero .foot i{font-style:normal;font-weight:700}
  /* cards */
  .duo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
  .card{background:#fff;border:.5px solid var(--line);border-radius:14px;padding:12px 13px;
    box-shadow:0 2px 8px rgba(27,42,107,.05)}
  .card .t{font-size:11.5px;color:var(--sub)}
  .card .n{display:flex;align-items:baseline;gap:3px;margin-top:3px}
  .card .n b{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:.2px}
  .card .n i{font-style:normal;font-size:11px;color:var(--sub);font-weight:600}
  .card .s{font-size:10.5px;color:var(--sub);margin-top:4px;line-height:1.5}
  .card .s em{font-style:normal;font-weight:700;color:#3A465C}
  .k-blue b{color:var(--indigo)} .k-purple b{color:var(--purple)}
  .k-cyan b{color:var(--cyan)} .k-green b{color:var(--green)}
  .k-orange b{color:var(--orange)}
  /* diffs */
  .diffs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
  .diff{background:#fff;border:.5px solid var(--line);border-radius:12px;padding:9px 10px}
  .diff .l{font-size:10.5px;color:var(--sub)}
  .diff .v{font-size:15px;font-weight:800;margin-top:3px;font-variant-numeric:tabular-nums}
  .diff .f{font-size:9.5px;color:#8A93A6;margin-top:2px}
  .pos{color:var(--green)} .neg{color:var(--red)}
  .rates{display:flex;gap:8px;margin-top:8px}
  .rate{flex:1;background:#fff;border:.5px solid var(--line);border-radius:12px;padding:8px 10px;
    display:flex;align-items:center;justify-content:space-between}
  .rate .l{font-size:11px;color:var(--sub)}
  .rate .v{font-size:14px;font-weight:800;color:var(--indigo);font-variant-numeric:tabular-nums}
  /* section */
  .sec{margin-top:16px}
  .sec-hd{display:flex;align-items:center;gap:8px;margin:0 2px 8px}
  .sec-hd h2{font-size:14px;margin:0;font-weight:800}
  .sec-hd .cnt{font-size:11px;color:var(--sub)}
  .sec-hd .sp{flex:1}
  .sortbtn{height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:#fff;
    color:var(--indigo);font-size:11px;font-weight:700;touch-action:manipulation;cursor:pointer}
  .list{background:#fff;border:.5px solid var(--line);border-radius:14px;overflow:hidden;
    box-shadow:0 2px 8px rgba(27,42,107,.05)}
  .row{padding:10px 13px;border-bottom:.5px solid #F0F3FA}
  .row:last-child{border-bottom:none}
  .row .l1{display:flex;align-items:baseline;gap:6px}
  .row .name{font-size:13px;font-weight:700}
  .row .rng{font-size:10px;color:#8A93A6}
  .row .sp{flex:1}
  .row .val{font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}
  .row .unit{font-size:10px;color:var(--sub)}
  .row .l2{display:flex;gap:10px;margin-top:4px;font-size:10.5px;color:var(--sub);flex-wrap:wrap}
  .row .l2 em{font-style:normal;font-weight:700}
  .bar{height:5px;border-radius:3px;background:#EEF1F9;margin-top:7px;overflow:hidden;position:relative}
  .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:linear-gradient(90deg,#2E4FE0,#5C7BF5)}
  .bar i.warn{background:linear-gradient(90deg,#E9A23B,#F2C266)}
  .empty{text-align:center;color:var(--sub);font-size:12px;padding:34px 0}
  .note{background:#fff;border:.5px solid var(--line);border-radius:14px;padding:12px 13px;font-size:11.5px;
    color:var(--sub);line-height:1.75}
  .note b{color:#3A465C}
  /* 底部栏 */
  .tabs{position:fixed;left:0;right:0;bottom:0;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);
    border-top:.5px solid var(--line);display:flex;padding:6px 0 22px;z-index:20}
  .tabs button{flex:1;border:none;background:transparent;color:#9AA3B5;font-size:11px;font-weight:700;
    display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 0;touch-action:manipulation;cursor:pointer}
  .tabs button .ic{font-size:17px;line-height:1}
  .tabs button.on{color:var(--indigo)}
  /* loading */
  .loading{position:fixed;left:50%;bottom:88px;transform:translateX(-50%);background:rgba(16,24,40,.86);color:#fff;
    font-size:12px;padding:8px 14px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .2s;z-index:30}
  .loading.on{opacity:1}
  .tag{display:inline-block;font-size:9.5px;padding:1px 5px;border-radius:4px;background:#E8EDFF;color:var(--indigo);font-weight:700}
  .tag.g{background:#E6F6EF;color:var(--green)}
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div>
      <div class="title">光纤对账</div>
      <div class="subtitle">SPL 采购光纤对账</div>
    </div>
    <div class="sp"></div>
    <button class="iconbtn" id="btnRefresh" title="重新取数">↻</button>
  </div>

  <div id="pageMain">
    <div class="years" id="years"></div>
    <div class="modes" id="modes"></div>
    <div class="rangebar">
      <span id="rangeText">—</span>
      <span class="sp"></span>
      <span class="badge" id="offlineBadge" style="display:none">离线缓存</span>
    </div>

    <div class="hero">
      <div class="b1"></div><div class="b2"></div>
      <div class="lab">已到货（芯公里）</div>
      <div class="big"><b id="heroVal">—</b><span>万芯公里</span></div>
      <div class="foot">
        <span>订单需求 <i id="heroSch">—</i> 万</span>
        <span>到货覆盖率 <i id="heroRate">—</i></span>
      </div>
    </div>

    <div class="duo">
      <div class="card k-blue"><div class="t">订单需求（芯公里）</div>
        <div class="n"><b id="vSch">—</b><i>万</i></div>
        <div class="s" id="sSch">—</div></div>
      <div class="card k-purple"><div class="t">计划排产（芯公里）</div>
        <div class="n"><b id="vPlan">—</b><i>万</i></div>
        <div class="s" id="sPlan">—</div></div>
      <div class="card k-cyan"><div class="t">已采购（芯公里）</div>
        <div class="n"><b id="vPur">—</b><i>万</i></div>
        <div class="s" id="sPur">—</div></div>
      <div class="card k-green"><div class="t">光纤在库（芯公里）</div>
        <div class="n"><b id="vStock">—</b><i>万</i></div>
        <div class="s" id="sStock">—</div></div>
    </div>

    <div class="diffs">
      <div class="diff"><div class="l">采购差异</div><div class="v" id="dPur">—</div><div class="f">采购 − 需求</div></div>
      <div class="diff"><div class="l">实际到货差异</div><div class="v" id="dRec">—</div><div class="f">到货 − 需求</div></div>
      <div class="diff"><div class="l">ERP账务同步差异</div><div class="v" id="dSync">—</div><div class="f">到货 − 采购</div></div>
    </div>
    <div class="rates">
      <div class="rate"><span class="l">采购覆盖率</span><span class="v" id="rPur">—</span></div>
      <div class="rate"><span class="l">到货覆盖率</span><span class="v" id="rRec">—</span></div>
    </div>

    <div class="sec">
      <div class="sec-hd">
        <h2 id="periodTitle">周期汇总</h2>
        <span class="cnt" id="periodCount">—</span>
        <span class="sp"></span>
        <button class="sortbtn" id="btnOrder">最新在上</button>
      </div>
      <div class="list" id="periodList"></div>
    </div>
  </div>

  <div id="pageMore" style="display:none">
    <div class="duo" style="margin-top:0">
      <div class="card k-cyan"><div class="t">生产用量（芯公里）</div>
        <div class="n"><b id="vUse">—</b><i>万</i></div>
        <div class="s">全年级，按记录完成时间</div></div>
      <div class="card k-orange"><div class="t">非正常压库（芯公里）</div>
        <div class="n"><b id="vCable">—</b><i>万</i></div>
        <div class="s">4919 入库单，按产品去重</div></div>
    </div>

    <div class="sec">
      <div class="sec-hd"><h2>光纤在库明细</h2><span class="cnt" id="stockCount">—</span><span class="sp"></span></div>
      <div class="list" id="stockList"></div>
    </div>

    <div class="sec">
      <div class="sec-hd"><h2>口径说明</h2></div>
      <div class="note">
        <b>采购量</b>取 ERP 下单量；<b>到货量</b>取 SPL 已审核入库净额（入库 − 退货），均按采购单<b>承诺交期周</b>归集，差异仅供参考。<br>
        <b>订单需求</b>：OEM 上传/自营新增的订单排产所需光纤；合同号 2 开头算 OEM，其余算自营。<br>
        <b>计划排产</b>：按排产周归集；合同号含 BY 的算备库，不计入 OEM/自营。<br>
        <b>已采购/在库</b>：采购单号 LF-/CG 开头的算自营，其余算 OEM。<br>
        <b>按月/季度/年</b>为按周归集汇总（以周末所在月归属），采购和到货为全厂口径。<br>
        <span id="updText">更新时间 —</span>
      </div>
    </div>
  </div>
</div>

<div class="tabs">
  <button id="tab1" class="on"><span class="ic">▦</span>汇总</button>
  <button id="tab2"><span class="ic">⋯</span>更多</button>
</div>
<div class="loading" id="loading">取数中…</div>

<script>
window.__APP__ = /*DATA*/ null;
</script>
<script>
(function(){
  var APP = window.__APP__ || {totals:{}, periods:{}, years:[], year:0, mode:'month', stockLines:[], updated:'—'};
  var state = {year: APP.year, mode: APP.mode || 'month', desc: true};

  function n2(v){ return (Number(v||0)/10000).toFixed(2); }
  function raw(v){ return Number(v||0).toLocaleString('en-US',{maximumFractionDigits:1}); }
  function signed(v){
    var x = Number(v||0)/10000;
    var s = (x>=0?'+':'−') + Math.abs(x).toFixed(2) + ' 万';
    return s;
  }
  function cls(v){ var x=Number(v||0); return x>0?'pos':(x<0?'neg':''); }
  function pct(a,b){ if(!Number(b)) return '—'; return (Number(a)/Number(b)*100).toFixed(1)+'%'; }

  function renderYears(){
    var h='';
    (APP.years||[]).forEach(function(y){
      h += '<button data-y="'+y+'"'+(y===state.year?' class="on"':'')+'>'+y+'</button>';
    });
    document.getElementById('years').innerHTML=h;
    [].forEach.call(document.querySelectorAll('#years button'), function(b){
      b.onclick=function(){ var y=Number(b.getAttribute('data-y')); if(y!==state.year) loadYear(y); };
    });
  }
  function renderModes(){
    var modes=[['week','按周'],['month','按月'],['quarter','按季度'],['year','按年']];
    var h='';
    modes.forEach(function(m){
      h += '<button data-m="'+m[0]+'"'+(m[0]===state.mode?' class="on"':'')+'>'+m[1]+'</button>';
    });
    document.getElementById('modes').innerHTML=h;
    [].forEach.call(document.querySelectorAll('#modes button'), function(b){
      b.onclick=function(){ state.mode=b.getAttribute('data-m'); renderModes(); renderTotals(); renderPeriods(); };
    });
  }

  function renderTotals(){
    var t = APP.totals || {};
    document.getElementById('heroVal').textContent = n2(t.received);
    document.getElementById('heroSch').textContent = n2(t.schedule);
    document.getElementById('heroRate').textContent = pct(t.received, t.schedule);

    document.getElementById('vSch').textContent = n2(t.schedule);
    document.getElementById('sSch').innerHTML = 'OEM <em>'+n2(t.scheduleOem)+'</em> · 自营 <em>'+n2(t.scheduleSelf)+'</em>';
    document.getElementById('vPlan').textContent = n2(t.plan);
    document.getElementById('sPlan').innerHTML = 'OEM <em>'+n2(t.planOem)+'</em> · 自营 <em>'+n2(t.planSelf)+'</em> · 备库 <em>'+n2(t.planStock)+'</em>';
    document.getElementById('vPur').textContent = n2(t.purchase);
    document.getElementById('sPur').innerHTML = 'OEM <em>'+n2(t.purchaseOem)+'</em> · 自营 <em>'+n2(t.purchaseSelf)+'</em>';
    document.getElementById('vStock').textContent = n2(t.stockTotal);
    document.getElementById('sStock').innerHTML = 'OEM <em>'+n2(t.stockOem)+'</em> · 自营 <em>'+n2(t.stockSelf)+'</em>';

    var dp=document.getElementById('dPur'), dr=document.getElementById('dRec'), ds=document.getElementById('dSync');
    dp.textContent = signed(t.purchaseDiff); dp.className='v '+cls(t.purchaseDiff);
    dr.textContent = signed(t.receivedDiff); dr.className='v '+cls(t.receivedDiff);
    ds.textContent = signed(t.receivedPurchaseDiff); ds.className='v '+cls(t.receivedPurchaseDiff);
    document.getElementById('rPur').textContent = pct(t.purchase, t.schedule);
    document.getElementById('rRec').textContent = pct(t.received, t.schedule);

    document.getElementById('vUse').textContent = n2(t.usage);
    document.getElementById('vCable').textContent = n2(t.cable);
    document.getElementById('updText').textContent = '更新时间 ' + (APP.updated||'—') + '（'+state.year+' 年）';
    document.getElementById('offlineBadge').style.display = APP.offline ? '' : 'none';
    document.getElementById('rangeText').textContent = (APP.rangeText && APP.rangeText[state.mode]) || '—';
    document.getElementById('periodTitle').textContent = ({week:'周汇总',month:'月汇总',quarter:'季度汇总',year:'年汇总'})[state.mode] || '周期汇总';
  }

  function renderPeriods(){
    var rows = (APP.periods && APP.periods[state.mode]) || [];
    var box = document.getElementById('periodList');
    document.getElementById('periodCount').textContent = rows.length + ' 个周期';
    if(!rows.length){ box.innerHTML='<div class="empty">这个年份还没有维护数据</div>'; return; }
    var list = rows.slice();
    if(state.desc) list.reverse();
    var h='';
    list.forEach(function(r){
      var rate = r.schedule ? Math.min(1, r.received/r.schedule) : 0;
      var warn = r.schedule && r.received < r.schedule;
      h += '<div class="row">'
        +  '<div class="l1"><span class="name">'+r.label+'</span>'
        +  '<span class="rng">'+r.desc+'</span><span class="sp"></span>'
        +  '<span class="val">'+n2(r.received)+'</span><span class="unit">万到货</span></div>'
        +  '<div class="l2">'
        +    '<span>需求 <em>'+n2(r.schedule)+'</em> 万</span>'
        +    '<span>采购 <em>'+n2(r.purchase)+'</em> 万</span>'
        +    '<span class="'+cls(r.purchaseDiff)+'">采购差异 '+(Number(r.purchaseDiff)>=0?'+':'−')+n2(Math.abs(r.purchaseDiff))+'</span>'
        +  '</div>'
        +  '<div class="bar"><i class="'+(warn?'warn':'')+'" style="width:'+(rate*100).toFixed(1)+'%"></i></div>'
        + '</div>';
    });
    box.innerHTML=h;
  }

  function renderStock(){
    var lines = APP.stockLines || [];
    var box = document.getElementById('stockList');
    document.getElementById('stockCount').textContent = lines.length + ' 个采购单行 · 合计 ' + n2(APP.totals && APP.totals.stockTotal) + ' 万芯公里';
    if(!lines.length){ box.innerHTML='<div class="empty">没有在库记录</div>'; return; }
    var h='';
    lines.forEach(function(l){
      h += '<div class="row">'
        +  '<div class="l1"><span class="name" style="font-size:12px">'+l.po+'</span>'
        +  (l.self?'<span class="tag g">自营</span>':'<span class="tag">OEM</span>')
        +  '<span class="sp"></span><span class="val">'+raw(l.km)+'</span><span class="unit">km</span></div>'
        +  '<div class="l2"><span>'+l.item+'</span><span>盘数 <em>'+l.reels+'</em></span></div>'
        + '</div>';
    });
    box.innerHTML=h;
  }

  document.getElementById('btnOrder').onclick=function(){
    state.desc=!state.desc;
    this.textContent = state.desc ? '最新在上' : '最早在上';
    renderPeriods();
  };
  document.getElementById('btnRefresh').onclick=function(){
    document.getElementById('loading').classList.add('on');
    if(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.fiberQuery){
      window.webkit.messageHandlers.fiberQuery.postMessage({year:state.year});
    } else {
      location.reload();
    }
  };
  document.getElementById('tab1').onclick=function(){
    document.getElementById('pageMain').style.display='';
    document.getElementById('pageMore').style.display='none';
    this.classList.add('on'); document.getElementById('tab2').classList.remove('on');
  };
  document.getElementById('tab2').onclick=function(){
    document.getElementById('pageMain').style.display='none';
    document.getElementById('pageMore').style.display='';
    this.classList.add('on'); document.getElementById('tab1').classList.remove('on');
  };

  function loadYear(y){
    state.year = y;
    document.getElementById('loading').classList.add('on');
    if(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.fiberQuery){
      window.webkit.messageHandlers.fiberQuery.postMessage({year:y});
    } else {
      location.search = '?year='+y;
    }
  }

  window.__applyApp = function(app){
    if(!app) return;
    APP = app;
    state.year = APP.year; state.mode = APP.mode || state.mode;
    document.getElementById('loading').classList.remove('on');
    renderYears(); renderModes(); renderTotals(); renderPeriods(); renderStock();
  };

  renderYears(); renderModes(); renderTotals(); renderPeriods(); renderStock();
})();
</script>
</body>
</html>
`

const USER_NAME = "zhangzhuoyan"
// 预置登录令牌（30 天有效，失效后 App 会弹窗让你输一次密码，只存本机）
const SEED_TOKEN = "339687ae-a2df-40ba-8858-770d855bded8"
const SEED_EXP = 1800576000000   // 令牌到期时间
// 内置账号指纹（加密后的密码，不是明文）：令牌失效时用它静默换新令牌，你不用手动登录
const SEED_MD5 = "c7635bfd99248a2cdef8249ef7bfbef4"

const K_TOKEN = "fiber_token"
const K_EXP = "fiber_token_exp"
const K_MD5 = "fiber_pwmd5"

/* 钥匙串安全读写：iOS 里 key 不存在时 Keychain.get 会抛错，必须兜住 */
function kget(k) {
  try { const v = Keychain.get(k); return v == null ? null : v } catch (e) { return null }
}
function kset(k, v) {
  try { Keychain.set(String(v), k); return true } catch (e) { return false }
}
function kdel(k) {
  try { Keychain.remove(k); return true } catch (e) { return false }
}
function base() {
  const v = kget("fiber_base")
  return (v && v.trim()) ? v.trim() : BASE_DEFAULT
}

/* ---------------- 模板（线上优先，本地缓存兜底） ---------------- */
function tplCacheFile() {
  const fm = FileManager.local()
  return fm.joinPath(fm.documentsDirectory(), "fiber_tpl_v1.html")
}
function readTplCache() {
  try {
    const fm = FileManager.local(), p = tplCacheFile()
    if (!fm.fileExists(p)) return null
    const t = fm.readString(p)
    if (t && t.indexOf("/*DATA*/ null") >= 0) return t
  } catch (e) {}
  return null
}
function writeTplCache(t) {
  try { FileManager.local().writeString(tplCacheFile(), t) } catch (e) {}
}
async function fetchRemoteTemplate() {
  try {
    const r = new Request(TEMPLATE_URL + "?t=" + Date.now())
    r.timeoutInterval = 5
    const t = await r.loadString()
    if (t && t.indexOf("window.__APP__") >= 0 && t.indexOf("/*DATA*/ null") >= 0) return t
  } catch (e) {}
  return null
}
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

/* ---------------- md5（登录要 PASS-MD5-E-<md5>） ---------------- */
function md5(str) {
  function rl(n, c) { return (n << c) | (n >>> (32 - c)) }
  function au(x, y) { var l = (x & 0xFFFF) + (y & 0xFFFF); return (((x >> 16) + (y >> 16) + (l >> 16)) << 16) | (l & 0xFFFF) }
  function cmn(q, a, b, x, s, t) { return au(rl(au(au(a, q), au(x, t)), s), b) }
  function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t) }
  function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t) }
  function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t) }
  function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t) }
  function sb(s) {
    var i, nblk = ((s.length + 8) >> 6) + 1, blks = new Array(nblk * 16)
    for (i = 0; i < nblk * 16; i++) blks[i] = 0
    for (i = 0; i < s.length; i++) blks[i >> 2] |= s.charCodeAt(i) << ((i % 4) * 8)
    blks[i >> 2] |= 0x80 << ((i % 4) * 8)
    blks[nblk * 16 - 2] = s.length * 8
    return blks
  }
  function hex(n) {
    var s = "", j
    for (j = 0; j <= 3; j++) s += ("0" + ((n >>> (j * 8 + 4)) & 0x0F).toString(16)).slice(-1) + ("0" + ((n >>> (j * 8)) & 0x0F).toString(16)).slice(-1)
    return s
  }
  var utf8 = unescape(encodeURIComponent(String(str)))
  var x = sb(utf8), i
  var a = 1732584193, b = -271733879, c = -1732584194, d = 271733878
  for (i = 0; i < x.length; i += 16) {
    var oa = a, ob = b, oc = c, od = d
    a = ff(a, b, c, d, x[i], 7, -680876936); d = ff(d, a, b, c, x[i + 1], 12, -389564586)
    c = ff(c, d, a, b, x[i + 2], 17, 606105819); b = ff(b, c, d, a, x[i + 3], 22, -1044525330)
    a = ff(a, b, c, d, x[i + 4], 7, -176418897); d = ff(d, a, b, c, x[i + 5], 12, 1200080426)
    c = ff(c, d, a, b, x[i + 6], 17, -1473231341); b = ff(b, c, d, a, x[i + 7], 22, -45705983)
    a = ff(a, b, c, d, x[i + 8], 7, 1770035416); d = ff(d, a, b, c, x[i + 9], 12, -1958414417)
    c = ff(c, d, a, b, x[i + 10], 17, -42063); b = ff(b, c, d, a, x[i + 11], 22, -1990404162)
    a = ff(a, b, c, d, x[i + 12], 7, 1804603682); d = ff(d, a, b, c, x[i + 13], 12, -40341101)
    c = ff(c, d, a, b, x[i + 14], 17, -1502002290); b = ff(b, c, d, a, x[i + 15], 22, 1236535329)
    a = gg(a, b, c, d, x[i + 1], 5, -165796510); d = gg(d, a, b, c, x[i + 6], 9, -1069501632)
    c = gg(c, d, a, b, x[i + 11], 14, 643717713); b = gg(b, c, d, a, x[i], 20, -373897302)
    a = gg(a, b, c, d, x[i + 5], 5, -701558691); d = gg(d, a, b, c, x[i + 10], 9, 38016083)
    c = gg(c, d, a, b, x[i + 15], 14, -660478335); b = gg(b, c, d, a, x[i + 4], 20, -405537848)
    a = gg(a, b, c, d, x[i + 9], 5, 568446438); d = gg(d, a, b, c, x[i + 14], 9, -1019803690)
    c = gg(c, d, a, b, x[i + 3], 14, -187363961); b = gg(b, c, d, a, x[i + 8], 20, 1163531501)
    a = gg(a, b, c, d, x[i + 13], 5, -1444681467); d = gg(d, a, b, c, x[i + 2], 9, -51403784)
    c = gg(c, d, a, b, x[i + 7], 14, 1735328473); b = gg(b, c, d, a, x[i + 12], 20, -1926607734)
    a = hh(a, b, c, d, x[i + 5], 4, -378558); d = hh(d, a, b, c, x[i + 8], 11, -2022574463)
    c = hh(c, d, a, b, x[i + 11], 16, 1839030562); b = hh(b, c, d, a, x[i + 14], 23, -35309556)
    a = hh(a, b, c, d, x[i + 1], 4, -1530992060); d = hh(d, a, b, c, x[i + 4], 11, 1272893353)
    c = hh(c, d, a, b, x[i + 7], 16, -155497632); b = hh(b, c, d, a, x[i + 10], 23, -1094730640)
    a = hh(a, b, c, d, x[i + 13], 4, 681279174); d = hh(d, a, b, c, x[i], 11, -358537222)
    c = hh(c, d, a, b, x[i + 3], 16, -722521979); b = hh(b, c, d, a, x[i + 6], 23, 76029189)
    a = hh(a, b, c, d, x[i + 9], 4, -640364487); d = hh(d, a, b, c, x[i + 12], 11, -421815835)
    c = hh(c, d, a, b, x[i + 15], 16, 530742520); b = hh(b, c, d, a, x[i + 2], 23, -995338651)
    a = ii(a, b, c, d, x[i], 6, -198630844); d = ii(d, a, b, c, x[i + 7], 10, 1126891415)
    c = ii(c, d, a, b, x[i + 14], 15, -1416354905); b = ii(b, c, d, a, x[i + 5], 21, -57434055)
    a = ii(a, b, c, d, x[i + 12], 6, 1700485571); d = ii(d, a, b, c, x[i + 3], 10, -1894986606)
    c = ii(c, d, a, b, x[i + 10], 15, -1051523); b = ii(b, c, d, a, x[i + 1], 21, -2054922799)
    a = ii(a, b, c, d, x[i + 8], 6, 1873313359); d = ii(d, a, b, c, x[i + 15], 10, -30611744)
    c = ii(c, d, a, b, x[i + 6], 15, -1560198380); b = ii(b, c, d, a, x[i + 13], 21, 1309151649)
    a = ii(a, b, c, d, x[i + 4], 6, -145523070); d = ii(d, a, b, c, x[i + 11], 10, -1120210379)
    c = ii(c, d, a, b, x[i + 2], 15, 718787259); b = ii(b, c, d, a, x[i + 9], 21, -343485551)
    a = au(a, oa); b = au(b, ob); c = au(c, oc); d = au(d, od)
  }
  return hex(a) + hex(b) + hex(c) + hex(d)
}

/* ---------------- 登录 ---------------- */
function saveToken(tok, expSec) {
  try {
    kset(K_TOKEN, tok)
    kset(K_EXP, String(Date.now() + (Number(expSec || 2591999) - 300) * 1000))
  } catch (e) {}
}

async function doLogin(pwMd5) {
  try {
    const r = new Request(base() + P_TOKEN)
    r.method = "POST"
    r.timeoutInterval = 20
    r.headers = {
      "Authorization": "Basic YnJhdmV4OjEyMzQ1Ng==",
      "Content-Type": "application/x-www-form-urlencoded"
    }
    r.body = "username=" + encodeURIComponent(USER_NAME)
      + "&password=" + encodeURIComponent("PASS-MD5-E-" + pwMd5)
      + "&grant_type=password"
    const j = await r.loadJSON()
    if (j && j.access_token) {
      saveToken(j.access_token, j.expires_in)
      return j.access_token
    }
  } catch (e) {}
  return null
}

async function askPassword() {
  const a = new Alert()
  a.title = "需要登录一次"
  a.message = "公司系统登录密码（只存在本机，不上传）"
  a.addTextField("登录密码")
  a.addAction("确定")
  a.addCancelAction("取消")
  const idx = await a.present()
  if (idx !== 0) return null
  const v = (a.textFieldValue(0) || "").trim()
  return v || null
}

async function getToken(force) {
  if (!force) {
    const t = kget(K_TOKEN)
    const e = Number(kget(K_EXP) || 0)
    if (t && e && Date.now() < e) return t
  }
  const saved = kget(K_MD5)
  if (saved) {
    const t = await doLogin(saved)
    if (t) return t
  }
  if (!force && SEED_TOKEN && Date.now() < SEED_EXP) return SEED_TOKEN
  // 静默登录：用内置账号信息换新令牌，不用你手动登录
  if (SEED_MD5) {
    const t0 = await doLogin(SEED_MD5)
    if (t0) return t0
  }
  const pw = await askPassword()
  if (!pw) throw new Error("没有登录信息，打不开数据")
  const md = md5(pw)
  const t = await doLogin(md)
  if (!t) throw new Error("密码不对，或者服务器连不上")
  kset(K_MD5, md)
  return t
}

/* ---------------- 取数 ---------------- */
function wait(ms) { return new Promise(function (res) { Timer.schedule(ms / 1000, false, res) }) }

async function getJSON(path, tok, label) {
  const tag = label || "数据"
  let lastErr = null
  for (let i = 0; i < 2; i++) {
    const r = new Request(base() + path)
    r.timeoutInterval = 120
    r.headers = { "Authorization": "Bearer " + tok, "Accept": "application/json" }
    let text = ""
    try {
      text = await r.loadString()
    } catch (e) {
      const sc = (r.response && r.response.statusCode) || 0
      if (sc === 401) { const err = new Error("登录已过期"); err.needLogin = true; throw err }
      const msg = String((e && e.message) || e)
      if (/timeout|timed out|超时|timedout/i.test(msg)) {
        lastErr = new Error("取「" + tag + "」超时（服务器响应慢，或手机没连公司 WiFi）")
      } else if (/hostname|connection|resolve|offline|network|connect/i.test(msg)) {
        lastErr = new Error("取「" + tag + "」连不上服务器（手机多半没连公司 WiFi）")
      } else {
        lastErr = new Error("取「" + tag + "」失败：" + msg)
      }
      if (i === 0) await wait(1500)
      continue
    }
    const sc = (r.response && r.response.statusCode) || 200
    if (sc === 401) { const err = new Error("登录已过期"); err.needLogin = true; throw err }
    if (sc >= 400) { lastErr = new Error("取「" + tag + "」失败：HTTP " + sc); if (i === 0) await wait(1200); continue }
    let j = null
    try { j = JSON.parse(text) } catch (e) { lastErr = new Error("取「" + tag + "」返回内容不对"); if (i === 0) await wait(1200); continue }
    if (Number(j.code) === 401 || j.error === "unauthorized") {
      const err = new Error("登录已过期"); err.needLogin = true; throw err
    }
    if (Number(j.code) !== 200) { lastErr = new Error("取「" + tag + "」失败：" + (j.msg || j.message || "查询失败")); if (i === 0) await wait(1200); continue }
    return j.data
  }
  throw lastErr || new Error("取数失败")
}

/* ---------------- 聚合 ---------------- */
function pad2(n) { return n < 10 ? "0" + n : "" + n }

function periodInfo(weekNo, start, end, mode) {
  if (mode === "week") return { key: "W" + weekNo, label: "第" + weekNo + "周", sortKey: weekNo }
  const a = end || start || ""
  const y = a.slice(0, 4)
  if (mode === "month") {
    const m = a.slice(0, 7)
    return { key: "M" + m, label: m, sortKey: m }
  }
  if (mode === "quarter") {
    const q = Math.floor((Number(a.slice(5, 7)) - 1) / 3) + 1
    return { key: "Q" + y + "-Q" + q, label: y + "年" + ["一", "二", "三", "四"][q - 1] + "季度", sortKey: y + "-Q" + q }
  }
  return { key: "Y" + y, label: y + "年", sortKey: y }
}

function monthRange(m) {
  const p = m.split("-")
  const last = new Date(Number(p[0]), Number(p[1]), 0).getDate()
  return p[0] + "-" + p[1] + "-01 ~ " + p[0] + "-" + p[1] + "-" + pad2(last)
}
function quarterRange(yq) {
  const p = yq.split("-Q"), y = Number(p[0]), q = Number(p[1])
  const m1 = 3 * (q - 1) + 1, m2 = 3 * q
  const last = new Date(y, m2, 0).getDate()
  return y + "-" + pad2(m1) + "-01 ~ " + y + "-" + pad2(m2) + "-" + pad2(last)
}

function buildMode(weeks, plans, mode) {
  const map = {}
  const blank = function (info) {
    return {
      key: info.key, label: info.label, sortKey: info.sortKey, weekNoFirst: null, weekNoLast: null,
      start: "", end: "",
      schedule: 0, purchase: 0, received: 0,
      scheduleSelf: 0, purchaseSelf: 0, receivedSelf: 0,
      plan: 0, planSelf: 0, planStock: 0
    }
  }
  const touch = function (info, weekNo, start, end) {
    let g = map[info.key]
    if (!g) { g = blank(info); map[info.key] = g }
    if (g.weekNoFirst === null || weekNo < g.weekNoFirst) g.weekNoFirst = weekNo
    if (g.weekNoLast === null || weekNo > g.weekNoLast) g.weekNoLast = weekNo
    if (start && (!g.start || start < g.start)) g.start = start
    if (end && (!g.end || end > g.end)) g.end = end
    return g
  }
  weeks.forEach(function (w) {
    const info = periodInfo(w.weekNo, w.weekStart, w.weekEnd, mode)
    const g = touch(info, w.weekNo, w.weekStart, w.weekEnd)
    g.schedule += Number(w.scheduleCoreKm || 0)
    g.purchase += Number(w.purchaseKm || 0)
    g.received += Number(w.receivedKm || 0)
    g.scheduleSelf += Number(w.scheduleSelfCoreKm || 0)
    g.purchaseSelf += Number(w.purchaseSelfKm || 0)
    g.receivedSelf += Number(w.receivedSelfKm || 0)
  })
  plans.forEach(function (p) {
    const info = periodInfo(p.weekNo, p.weekStart, p.weekEnd, mode)
    if (!map[info.key]) {
      const g = blank(info)
      g.start = p.weekStart; g.end = p.weekEnd
      g.weekNoFirst = p.weekNo; g.weekNoLast = p.weekNo
      map[info.key] = g
    }
    const g = touch(info, p.weekNo, p.weekStart, p.weekEnd)
    g.plan += Number(p.planCoreKm || 0)
    g.planSelf += Number(p.planSelfCoreKm || 0)
    g.planStock += Number(p.planStockCoreKm || 0)
  })
  const out = Object.keys(map).map(function (k) {
    const g = map[k]
    if (mode === "week") g.desc = g.start + " ~ " + g.end
    else if (mode === "month") g.desc = monthRange(g.label)
    else if (mode === "quarter") g.desc = quarterRange(g.sortKey)
    else g.desc = g.label.replace("年","") + "-01-01 ~ " + g.label.replace("年","") + "-12-31"
    g.purchaseDiff = Math.round((g.purchase - g.schedule) * 1000) / 1000
    g.receivedDiff = Math.round((g.received - g.schedule) * 1000) / 1000
    g.receivedPurchaseDiff = Math.round((g.received - g.purchase) * 1000) / 1000
    return g
  })
  out.sort(function (a, b) { return a.sortKey === b.sortKey ? 0 : (a.sortKey > b.sortKey ? 1 : -1) })
  return out
}

function buildApp(year, report, stock, usage) {
  const weeks = report.weekSummaries || []
  const plans = report.planWeeks || []
  const periods = {
    week: buildMode(weeks, plans, "week"),
    month: buildMode(weeks, plans, "month"),
    quarter: buildMode(weeks, plans, "quarter"),
    year: buildMode(weeks, plans, "year")
  }
  const sum = function (arr, k) { let s = 0; for (const r of arr) s += Number(r[k] || 0); return s }
  const flat = periods.week
  const schedule = sum(flat, "schedule"), purchase = sum(flat, "purchase"), received = sum(flat, "received")
  const scheduleSelf = sum(flat, "scheduleSelf"), purchaseSelf = sum(flat, "purchaseSelf"), receivedSelf = sum(flat, "receivedSelf")
  const plan = sum(flat, "plan"), planSelf = sum(flat, "planSelf"), planStock = sum(flat, "planStock")

  const totals = {
    schedule: schedule, purchase: purchase, received: received,
    scheduleSelf: scheduleSelf, purchaseSelf: purchaseSelf, receivedSelf: receivedSelf,
    plan: plan, planSelf: planSelf, planStock: planStock,
    scheduleOem: schedule - scheduleSelf,
    purchaseOem: purchase - purchaseSelf,
    receivedOem: received - receivedSelf,
    planOem: plan - planSelf - planStock,
    purchaseDiff: purchase - schedule,
    receivedDiff: received - schedule,
    receivedPurchaseDiff: received - purchase,
    stockTotal: Number((stock && stock.totalKm) || 0),
    stockOem: Number((stock && stock.oemKm) || 0),
    stockSelf: Number((stock && stock.selfKm) || 0),
    usage: Number((usage && usage.usageKm) || 0),
    cable: Number((usage && usage.cableKm) || 0)
  }

  const lines = ((stock && stock.lines) || []).map(function (l) {
    return {
      po: l.poNumber, item: l.itemDesc, reels: l.reelCount,
      km: Math.round(Number(l.quantityKm || 0) * 10) / 10, self: !!l.self
    }
  }).sort(function (a, b) { return b.km - a.km })

  const wk = periods.week
  const rangeWeek = wk.length ? ("第" + wk[0].weekNoFirst + "~" + wk[wk.length - 1].weekNoLast + "周（" + wk[0].start + " ~ " + wk[wk.length - 1].end + "）") : "—"
  const rangeText = {
    week: rangeWeek,
    month: "按周末所在月归月 · " + (periods.month.length ? periods.month[0].label + " ~ " + periods.month[periods.month.length - 1].label : "—"),
    quarter: "按周末所在季度归集 · " + (periods.quarter.length ? periods.quarter[0].label + " ~ " + periods.quarter[periods.quarter.length - 1].label : "—"),
    year: year + " 年 · 第1周起算（" + (wk.length ? wk[0].start : "—") + "）"
  }

  const now = new Date()
  return {
    year: year,
    years: [year - 1, year, year + 1],
    mode: "month",
    totals: totals,
    periods: periods,
    stockLines: lines,
    rangeText: rangeText,
    updated: year + "/" + pad2(now.getMonth() + 1) + "/" + pad2(now.getDate()) + " " + pad2(now.getHours()) + ":" + pad2(now.getMinutes()),
    offline: false
  }
}

/* ---------------- 缓存 ---------------- */
function cacheFile(year) {
  const fm = FileManager.local()
  return fm.joinPath(fm.documentsDirectory(), "fiber_cache_" + year + ".json")
}
function writeCache(app) {
  try { FileManager.local().writeString(cacheFile(app.year), JSON.stringify(app)) } catch (e) {}
}
function readCache(year) {
  try {
    const fm = FileManager.local(), p = cacheFile(year)
    if (!fm.fileExists(p)) return null
    return JSON.parse(fm.readString(p))
  } catch (e) { return null }
}

/* ---------------- 整年取数 ---------------- */
async function loadYear(year) {
  let tok = await getToken(false)
  try {
    return await fetchYear(year, tok)
  } catch (e) {
    if (e && e.needLogin) {
      tok = await getToken(true)
      return await fetchYear(year, tok)
    }
    throw e
  }
}

async function fetchYear(year, tok) {
  const a = await getJSON(P_REPORT + year, tok, "报表汇总")
  const b = await getJSON(P_STOCK, tok, "光纤在库")
  const c = await getJSON(P_USAGE + year, tok, "生产用量")
  const app = buildApp(year, a, b, c)
  writeCache(app)
  return app
}

/* ---------------- 自查（出错时给一句明白话） ---------------- */
async function diagnose(tok) {
  const out = []
  const items = [
    ["内网报表网页", "http://192.168.0.161:9513/others/", false],
    ["在库接口", base() + P_STOCK, true],
    ["报表接口", base() + P_REPORT + new Date().getFullYear(), true]
  ]
  for (let k = 0; k < items.length; k++) {
    const name = items[k][0], url = items[k][1], needTok = items[k][2]
    const r = new Request(url)
    r.timeoutInterval = 25
    if (needTok) r.headers = { "Authorization": "Bearer " + tok, "Accept": "application/json" }
    try {
      const txt = await r.loadString()
      const sc = (r.response && r.response.statusCode) || 200
      out.push(name + "：通（HTTP " + sc + "，" + txt.length + " 字）" + (needTok ? "\n  开头=" + txt.slice(0, 90).replace(/\s+/g, " ") : ""))
    } catch (e) {
      const sc = (r.response && r.response.statusCode) || 0
      out.push(name + "：不通（" + (sc ? "HTTP " + sc : "无响应") + "｜" + String((e && e.message) || e) + "）")
    }
  }
  return out.join("\n")
}

/* ---------------- 主流程 ---------------- */
async function main() {
  const tplPromise = loadTemplate()
  const nowYear = new Date().getFullYear()
  let app
  try {
    app = await loadYear(nowYear)
  } catch (err) {
    const cached = readCache(nowYear)
    if (cached) {
      cached.offline = true
      app = cached
    } else {
      const a = new Alert()
      a.title = "读不到数据"
      let diag = ""
      try { diag = await diagnose(SEED_TOKEN) } catch (e) { diag = "自查没跑起来：" + String((e && e.message) || e) }
      a.message = String((err && err.message) || err) + "\n\n—— 自查结果 ——\n" + diag + "\n\n点「复制自查」发我，我一眼就能看出卡在哪。"
      a.addAction("复制自查")
      a.addAction("关闭")
      const pick = await a.present()
      if (pick === 0) {
        try { Pasteboard.copy(a.message) } catch (e) {}
        try {
          const n = new Notification()
          n.title = "已复制自查结果"
          n.body = "发给大哥（我）就行"
          n.schedule()
        } catch (e) {}
      }
      return
    }
  }

  const tpl = await tplPromise
  const html = tpl.replace("/*DATA*/ null", function () { return JSON.stringify(app) })
  const wv = new WebView()

  try {
    wv.addMessageHandler("fiberQuery", async function (msg) {
      let q = msg
      if (typeof msg === "string") { try { q = JSON.parse(msg) } catch (e) { q = null } }
      let res = null
      try {
        const y = Number((q && q.year) || app.year)
        res = await loadYear(y)
      } catch (e) {
        res = null
      }
      if (res) {
        try {
          await wv.evaluateJavaScript("window.__applyApp && window.__applyApp(" + JSON.stringify(res) + ")")
        } catch (e) {}
      } else {
        try { await wv.evaluateJavaScript("document.getElementById('loading').classList.remove('on')") } catch (e) {}
      }
    })
  } catch (e) {}

  await wv.loadHTML(html)
  await wv.present(true)
}

await main()
Script.complete()
