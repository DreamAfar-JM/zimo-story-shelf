const $=id=>document.getElementById(id), cfg={endpoint:'https://bear-story-shelf.app.workbuddy.host',oauthRelayBaseUrl:'https://www.workbuddy.cn/v2/as/genie-baas/oauth',publishableKey:'wbpk_jf30sEVOMqUoyoXPCswXvD_hVheoZnWnJUFC7SMAACIZPZ4BwtJ7YLC'};
const first={id:'market',title:'At the Market · 在市场里',series:'海尼曼 GK',level:'Level A',page:0,liked:false,hidden:false};
let books=[],cloud,session,tab=0,current,editing,queue=Promise.resolve(),ready=false;
const cover='data:image/jpeg;base64,'+JSON.parse(market.split('const pages=')[1].split(',$=s=>')[0])[0].pic;
function fail(msg){$('notice').textContent=msg}
function message(e){let s=String(e?.message||e);return /quota|limit|额度|容量/i.test(s)?'云端额度不足，请检查用量。':/permission|权限|403|42501/i.test(s)?'当前账号没有权限。':/login|401|登录|provider/i.test(s)?'请检查应用的 WorkBuddy 登录设置并重新登录。':'云端操作没有完成，请检查网络、登录设置及应用发布状态。'}
async function value(q){const r=await q;if(r.error)throw r.error;return r.data}
function table(){if(!session)throw Error('登录');return cloud.database.from('books')}
async function init(){try{cloud=WorkBuddyCloud.createWorkBuddyCloud({endpoint:cfg.endpoint,publishableKey:cfg.publishableKey,oauthRelayBaseUrl:cfg.oauthRelayBaseUrl});let u=new URL(location.href);if(u.searchParams.has('code')||u.searchParams.has('error')){if(u.searchParams.get('provider')!=='workbuddy')throw Error('登录');session=await value(cloud.auth.handleWorkBuddyCallback());if(session)history.replaceState(null,'',u.pathname)}session=session||await value(cloud.auth.getSession());if(session)$('account').textContent='退出登录';await refresh()}catch(e){fail(message(e))}}
let kid=false,admin=false;
const db=name=>cloud.database.from(name);
async function refresh(){admin=!!session&&(await value(db('librarians').select('uid').limit(1))).length>0;const titles=await value(db('shelf').select('*').order('title'));const rows=session?await value(table().select('id,title,series,level,page,liked,hidden,opened')):[];books=titles.map(t=>{let r=rows.find(x=>x.id===t.id);return {...t,hidden:!t.published,page:r?.page||0,liked:!!r?.liked,opened:r?.opened,tracked:!!r}});ready=!!session;controls();render();fail('');await profile()}
function controls(){document.body.classList.toggle('child',kid);document.body.classList.toggle('guest',!ready);$('manage').hidden=!admin||kid;$('account').hidden=kid;$('kid').textContent=kid?'家长退出':'儿童模式';$('sync').textContent=ready?(admin?'管理员':'家长')+' · 个人阅读记录独立保存':'访客可直接阅读，登录后同步收藏和进度。';$('who').hidden=!ready||kid}
$('account').onclick=async()=>{try{if(!cloud)throw Error('网络');if(session){await queue;await value(cloud.auth.signOut());location.reload();return}const d=await value(cloud.auth.signInWithOAuth({provider:'workbuddy',redirectTo:location.origin+location.pathname}));location.assign(d.url)}catch(e){fail(message(e))}};
function gate(){if(ready)return true;fail('请先由家长登录并连接云端书架。');return false}
function save(b,patch){const job=queue.then(async()=>{if(!b.tracked){await value(table().insert({id:b.id,title:b.title,series:b.series,level:b.level}).select('id').single());b.tracked=true}const r=await value(table().update(patch).eq('id',b.id).select('id').single());if(!r)throw Error('权限');Object.assign(b,patch);render()});queue=job.catch(e=>fail(message(e)));return job}
function el(tag,text,cls='',click){let e=document.createElement(tag);e.textContent=text;e.className=cls;if(click)e.onclick=click;return e}
function requireAdmin(){if(!admin||kid||!session)throw Error('权限')}
