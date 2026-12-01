var e=Object.defineProperty,t=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(e){throw n=[e],e}},n=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r},r=Symbol(),i=(e,t)=>new Response(e,{headers:{"Content-Type":t.replace(/^[^;]+/,e=>e.toLowerCase())}}).formData(),a=1e4,o=e=>`headers`in e,s=async(e,t=Object.create(null))=>{let{all:n=!1,dot:r=!1}=t,i=(o(e)?e.headers:e.raw.headers).get(`Content-Type`)?.split(`;`)[0].trim().toLowerCase();return i===`multipart/form-data`||i===`application/x-www-form-urlencoded`?c(e,{all:n,dot:r}):{}};async function c(e,t){if(!o(e)&&e.bodyCache.formData)return l(await e.bodyCache.formData,t);let n=o(e)?e.headers:e.raw.headers,r=i(await e.arrayBuffer(),n.get(`Content-Type`)||``);o(e)||(e.bodyCache.formData=r);let a=await r;return a?l(a,t):{}}function l(e,t){let n=Object.create(null),r={count:0};return e.forEach((e,r)=>{t.all||r.endsWith(`[]`)?u(n,r,e):n[r]=e}),t.dot&&Object.entries(n).forEach(([e,t])=>{e.includes(`.`)&&(d(n,e,t,r),delete n[e])}),n}var u=(e,t,n)=>{e[t]===void 0?e[t]=t.endsWith(`[]`)?[n]:n:Array.isArray(e[t])?e[t].push(n):e[t]=[e[t],n]},d=(e,t,n,r)=>{if(/(?:^|\.)__proto__\./.test(t))return;let i=e,o=t.split(`.`,34);o.length>33&&f(),o.forEach((e,t)=>{t===o.length-1?i[e]=n:((!i[e]||typeof i[e]!=`object`||Array.isArray(i[e])||i[e]instanceof File)&&(r.count++>=a&&f(),i[e]=Object.create(null)),i=i[e])})},f=()=>{throw Error(`Nesting limit exceeded`)},p=e=>{let t=e.split(`/`);return t[0]===``&&t.shift(),t},m=e=>{let{groups:t,path:n}=h(e);return g(p(n),t)},h=e=>{let t=[];return e=e.replace(/\{[^}]+\}/g,(e,n)=>{let r=`@${n}`;return t.push([r,e]),r}),{groups:t,path:e}},g=(e,t)=>{for(let n=t.length-1;n>=0;n--){let[r]=t[n];for(let i=e.length-1;i>=0;i--)if(e[i].includes(r)){e[i]=e[i].replace(r,t[n][1]);break}}return e},ee={},te=(e,t)=>{if(e===`*`)return`*`;let n=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(n){let r=`${e}#${t}`;return ee[r]||(ee[r]=n[2]?t&&t[0]!==`:`&&t[0]!==`*`?[r,n[1],RegExp(`^${n[2]}(?=/${t})`)]:[e,n[1],RegExp(`^${n[2]}$`)]:[e,n[1],!0]),ee[r]}return null},ne=(e,t)=>{try{return t(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,e=>{try{return t(e)}catch{return e}})}},re=e=>ne(e,decodeURI),ie=e=>{let t=e.url,n=t.indexOf(`/`,t.indexOf(`:`)+4),r=n;for(;r<t.length;r++){let e=t.charCodeAt(r);if(e===37){let e=t.indexOf(`?`,r),i=t.indexOf(`#`,r),a=e===-1?i===-1?void 0:i:i===-1?e:Math.min(e,i),o=t.slice(n,a);return re(o.includes(`%25`)?o.replace(/%25/g,`%2525`):o)}if(e===63||e===35)break}return t.slice(n,r)},ae=e=>{let t=ie(e);return t.length>1&&t.at(-1)===`/`?t.slice(0,-1):t},_=(e,t,...n)=>(n.length&&(t=_(t,...n)),`${e?.[0]===`/`?``:`/`}${e}${t===`/`?``:`${e?.at(-1)===`/`?``:`/`}${t?.[0]===`/`?t.slice(1):t}`}`),oe=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(`:`))return null;let t=e.split(`/`),n=[],r=``;return t.forEach(e=>{if(e!==``&&!/\:/.test(e))r+=`/`+e;else if(/\:/.test(e)){if(e.charCodeAt(e.length-1)===63){n.length===0&&r===``?n.push(`/`):n.push(r);let t=e.slice(0,-1);r+=`/`+t,n.push(r)}else r+=`/`+e}}),n.filter((e,t,n)=>n.indexOf(e)===t)},se=e=>e.indexOf(`%`)===-1?e:ne(e,fe),ce=e=>(e.indexOf(`+`)!==-1&&(e=e.replace(/\+/g,` `)),se(e)),le=(e,t,n)=>{let r=e.indexOf(`#`,8);r!==-1&&(e=e.slice(0,r));let i;if(!n&&t&&t.indexOf(`%`)===-1&&t.indexOf(`+`)===-1){let n=e.indexOf(`?`,8),r=n;if(r===-1)return;for(e.startsWith(t,r+1)||(r=e.indexOf(`&${t}`,r+1));r!==-1;){let i=e.charCodeAt(r+t.length+1);if(i===61||i===38||isNaN(i)){if(r>n&&/(?:^|&)[^=&]*[%+]/.test(e.slice(n+1,r)))break;if(i===61){let n=r+t.length+2,i=e.indexOf(`&`,n);return ce(e.slice(n,i===-1?void 0:i))}return``}r=e.indexOf(`&${t}`,r+1)}if(i=/[%+]/.test(e),!i)return}let a=Object.create(null);i??=/[%+]/.test(e);let o=e.indexOf(`?`,8);for(;o!==-1;){let t=e.indexOf(`&`,o+1),r=e.indexOf(`=`,o);r>t&&t!==-1&&(r=-1);let s=e.slice(o+1,r===-1?t===-1?void 0:t:r);if(i&&(s=ce(s)),o=t,s===``)continue;let c;r===-1?c=``:(c=e.slice(r+1,t===-1?void 0:t),i&&(c=ce(c))),n?(a[s]&&Array.isArray(a[s])||(a[s]=[]),a[s].push(c)):a[s]??=c}return t?a[t]:a},ue=le,de=(e,t)=>le(e,t,!0),fe=decodeURIComponent,pe=class{raw;#e;#t;routeIndex=0;path;bodyCache={};constructor(e,t=`/`,n=[[]]){this.raw=e,this.path=t,this.#t=n}param(e){return e?this.#n(e):this.#r()}#n(e){let t=this.#t[0][this.routeIndex]?.[1][e],n=this.#i(t);return n&&se(n)}#r(){let e={},t=Object.keys(this.#t[0][this.routeIndex]?.[1]??{});for(let n of t){let t=this.#i(this.#t[0][this.routeIndex][1][n]);t!==void 0&&(e[n]=se(t))}return e}#i(e){return this.#t[1]?this.#t[1][e]:e}query(e){return ue(this.url,e)}queries(e){return de(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;let t=Object.create(null);return this.raw.headers.forEach((e,n)=>{t[n]=e}),t}async parseBody(e){return s(this,e)}#a=e=>{let{bodyCache:t,raw:n}=this,r=t[e];if(r)return r;for(let r in t)return t[r].then(t=>{r===`json`&&(t=JSON.stringify(t));let i=r===`formData`?void 0:n.headers.get(`content-type`);return new Response(t,{headers:i?{"Content-Type":i}:void 0})[e]()});return t[e]=n[e]()};json(){return this.#a(`text`).then(e=>JSON.parse(e))}text(){return this.#a(`text`)}arrayBuffer(){return this.#a(`arrayBuffer`)}bytes(){return this.#a(`arrayBuffer`).then(e=>new Uint8Array(e))}blob(){return this.#a(`blob`)}formData(){return this.#a(`formData`)}addValidatedData(e,t){(this.#e??={})[e]=t}valid(e){return this.#e?.[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[r](){return this.#t}get matchedRoutes(){return this.#t[0].map(([[,e]])=>e)}get routePath(){return this.#t[0].map(([[,e]])=>e)[this.routeIndex].path}},me={Stringify:1,BeforeStream:2,Stream:3},he=(e,t)=>{let n=new String(e);return n.isEscaped=!0,n.callbacks=t,n},ge=async(e,t,n,r,i)=>{typeof e==`object`&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));let a=e.callbacks;if(!a?.length)return Promise.resolve(e);i?i[0]+=e:i=[e];let o=Promise.all(a.map(e=>e({phase:t,buffer:i,context:r}))).then(e=>Promise.all(e.filter(Boolean).map(e=>ge(e,t,!1,r,i))).then(()=>i[0]));return n?he(await o,a):o},_e=`text/plain; charset=UTF-8`,ve=(e,t)=>({"Content-Type":e,...t}),v=(e,t)=>new Response(e,t),ye=class{#e;#t;env={};#n;finalized=!1;error;#r;#i;#a;#o;#s;#c;#l;#u;#d;constructor(e,t){this.#e=e,t&&(this.#i=t.executionCtx,this.env=t.env,this.#c=t.notFoundHandler,this.#d=t.path,this.#u=t.matchResult)}get req(){return this.#t??=new pe(this.#e,this.#d,this.#u),this.#t}get event(){if(this.#i&&`respondWith`in this.#i)return this.#i;throw Error(`This context has no FetchEvent`)}get executionCtx(){if(this.#i)return this.#i;throw Error(`This context has no ExecutionContext`)}get res(){return this.#a||=v(null,{headers:this.#l??=new Headers})}set res(e){if(this.#a&&e){e=v(e.body,e);for(let[t,n]of this.#a.headers.entries())if(t!==`content-type`){if(t===`set-cookie`){let t=this.#a.headers.getSetCookie();e.headers.delete(`set-cookie`);for(let n of t)e.headers.append(`set-cookie`,n)}else e.headers.set(t,n)}}this.#a=e,this.finalized=!0}render=(...e)=>(this.#s??=e=>this.html(e),this.#s(...e));setLayout=e=>this.#o=e;getLayout=()=>this.#o;setRenderer=e=>{this.#s=e};header=(e,t,n)=>{this.finalized&&(this.#a=v(this.#a.body,this.#a));let r=this.#a?this.#a.headers:this.#l??=new Headers;t===void 0?r.delete(e):n?.append?r.append(e,t):r.set(e,t)};status=e=>{this.#r=e};set=(e,t)=>{this.#n??=new Map,this.#n.set(e,t)};get=e=>this.#n?this.#n.get(e):void 0;get var(){return this.#n?Object.fromEntries(this.#n):{}}#f(e,t,n){let r=this.#a?new Headers(this.#a.headers):this.#l;if(typeof t==`object`&&t.headers){r??=new Headers;for(let[e,n]of new Headers(t.headers))e===`set-cookie`?r.append(e,n):r.set(e,n)}if(n){if(!r){let e=0;for(let t in n)if(++e>1||typeof n[t]!=`string`){r=new Headers;break}}if(r)for(let e in n){let t=n[e];if(typeof t==`string`)r.set(e,t);else{r.delete(e);for(let n of t)r.append(e,n)}}}return v(e,{status:typeof t==`number`?t:t?.status??this.#r,headers:r??n})}newResponse=(...e)=>this.#f(...e);body=(e,t,n)=>this.#f(e,t,n);text=(e,t,n)=>!this.#l&&!this.#r&&!t&&!n&&!this.finalized?new Response(e):this.#f(e,t,ve(_e,n));json=(e,t,n)=>this.#f(JSON.stringify(e),t,ve(`application/json`,n));html=(e,t,n)=>{let r=e=>this.#f(e,t,ve(`text/html; charset=UTF-8`,n));return typeof e==`object`?ge(e,me.Stringify,!1,{}).then(r):r(e)};redirect=(e,t)=>{let n=String(e);return this.header(`Location`,/[^\x00-\xFF]/.test(n)?encodeURI(n):n),this.newResponse(null,t??302)};notFound=()=>(this.#c??=()=>v(),this.#c(this))},be=(e,t,n)=>(r,i)=>{let a=-1;return o(0);async function o(s){if(s<=a)throw Error(`next() called multiple times`);a=s;let c,l=!1,u;if(e[s]?(u=e[s][0][0],r.req.routeIndex=s):u=s===e.length&&i||void 0,u)try{c=await u(r,()=>o(s+1))}catch(e){if(e instanceof Error&&t)r.error=e,c=await t(e,r),l=!0;else throw e}else r.finalized===!1&&n&&(c=await n(r));return c&&(r.finalized===!1||l)&&(r.res=c),r}},xe=[`get`,`post`,`put`,`delete`,`options`,`patch`,`query`],Se=`Can not add a route since the matcher is already built.`,Ce=class extends Error{},we=`__COMPOSED_HANDLER`,Te=e=>e.text(`404 Not Found`,404),Ee=(e,t)=>{if(`getResponse`in e){let n=e.getResponse();return t.newResponse(n.body,n)}return console.error(e),t.text(`Internal Server Error`,500)},De=class e{get;post;put;delete;options;patch;query;all;on;use;router;getPath;_basePath=`/`;#e=`/`;routes=[];constructor(e={}){[...xe,`all`].forEach(e=>{this[e]=(t,...n)=>{let r=e.toUpperCase();return typeof t==`string`?this.#e=t:this.#r(r,this.#e,t),n.forEach(e=>{this.#r(r,this.#e,e)}),this}}),this.on=(e,t,...n)=>{for(let r of[t].flat()){this.#e=r;for(let t of[e].flat()){let e=t.toUpperCase();for(let t of n)this.#r(e,this.#e,t)}}return this},this.use=(e,...t)=>(typeof e==`string`?this.#e=e:(this.#e=`*`,t.unshift(e)),t.forEach(e=>{this.#r(`ALL`,this.#e,e)}),this);let{strict:t,...n}=e;Object.assign(this,n),this.getPath=t??!0?e.getPath??ie:ae}#t(){let t=new e({router:this.router,getPath:this.getPath});return t.errorHandler=this.errorHandler,t.#n=this.#n,t.routes=this.routes,t}#n=Te;errorHandler=Ee;route(e,t){let n=this.basePath(e);return t.routes.map(e=>{let r;t.errorHandler===Ee?r=e.handler:(r=async(n,r)=>(await be([],t.errorHandler)(n,()=>e.handler(n,r))).res,r[we]=e.handler),n.#r(e.method,e.path,r,e.basePath)}),this}basePath(e){let t=this.#t();return t._basePath=_(this._basePath,e),t}onError=e=>(this.errorHandler=e,this);notFound=e=>(this.#n=e,this);mount(e,t,n){let r,i;n&&(typeof n==`function`?i=n:(i=n.optionHandler,r=n.replaceRequest===!1?e=>e:n.replaceRequest));let a=i?e=>{let t=i(e);return Array.isArray(t)?t:[t]}:e=>{let t;try{t=e.executionCtx}catch{}return[e.env,t]};return r||=(()=>{let t=_(this._basePath,e),n=t===`/`?0:t.length;return e=>{let t=new URL(e.url);return t.pathname=this.getPath(e).slice(n)||`/`,new Request(t,e)}})(),this.#r(`ALL`,_(e,`*`),async(e,n)=>{let i=await t(r(e.req.raw),...a(e));if(i)return i;await n()}),this}#r(e,t,n,r){t=_(this._basePath,t);let i={basePath:r===void 0?this._basePath:_(this._basePath,r),path:t,method:e,handler:n};this.router.add(e,t,[n,i]),this.routes.push(i)}#i(e,t){if(e instanceof Error)return this.errorHandler(e,t);throw e}#a(e,t,n,r){if(r===`HEAD`)return(async()=>new Response(null,await this.#a(e,t,n,`GET`)))();let i=this.getPath(e,{env:n}),a=this.router.match(r,i),o=new ye(e,{path:i,matchResult:a,env:n,executionCtx:t,notFoundHandler:this.#n});if(a[0].length===1){let e;try{e=a[0][0][0][0](o,async()=>{o.res=await this.#n(o)})}catch(e){return this.#i(e,o)}return e instanceof Promise?e.then(e=>e||(o.finalized?o.res:this.#n(o))).catch(e=>this.#i(e,o)):e??this.#n(o)}let s=be(a[0],this.errorHandler,this.#n);return(async()=>{try{let e=await s(o);if(!e.finalized)throw Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return e.res}catch(e){return this.#i(e,o)}})()}fetch=(e,...t)=>this.#a(e,t[1],t[0],e.method);request=(e,t,n,r)=>e instanceof Request?this.fetch(t?new Request(e,t):e,n,r):(e=e.toString(),this.fetch(new Request(/^https?:\/\//.test(e)?e:`http://localhost${_(`/`,e)}`,t),n,r));fire=()=>{addEventListener(`fetch`,e=>{e.respondWith(this.#a(e.request,e,void 0,e.request.method))})}},y=()=>Object.create(null),Oe=[];function ke(e,t){let n=this.buildAllMatchers(),r=((e,t)=>{let r=n[e]||n.ALL,i=r[2][t];if(i)return i;let a=t.match(r[0]);if(!a)return[[],Oe];let o=a.indexOf(``,1);return[r[1][o],a]});return this.match=r,r(e,t)}var Ae=`[^/]+`,je=`(?:|/.*)`,b=Symbol(),Me=new Set(`.\\+*[^]$()`);function Ne(e,t){return e.length===1?t.length===1?e<t?-1:1:-1:t.length===1?1:e===`.*`||e===`(?:|/.*)`?t===`(?:|/.*)`?-1:1:t===`.*`||t===`(?:|/.*)`?-1:e===`[^/]+`?1:t===`[^/]+`?-1:e.length===t.length?e<t?-1:1:t.length-e.length}var Pe=class e{#e;#t;#n=y();insert(t,n,r,i,a){let o=this;for(let n=0,a=t.length;n<a;n++){let s=t[n],c=s.length===1?s===`*`?n===a-1?[``,``,`.*`]:[``,``,Ae]:null:s===`/*`?[``,``,je]:s.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/),l;if(c){let t=c[1],n=c[2]||`[^/]+`;if(t&&c[2]&&(n===`.*`||(n=n.replace(/^\((?!\?:)(?=[^)]+\)$)/,`(?:`),/\((?!\?:)/.test(n))||n.length===1&&Me.has(n)))throw b;if(l=o.#n[n],!l){if(n!==`.*`&&n!==`(?:|/.*)`){for(let e in o.#n)if((n.length>1||e.length>1)&&e!==`.*`&&e!==`(?:|/.*)`)throw b}l=o.#n[n]=new e}t!==``&&(l.#t??=i.varIndex++,r.push([t,l.#t]))}else if(l=o.#n[s],!l){for(let e in o.#n)if(e.length>1&&e!==`.*`&&e!==`(?:|/.*)`)throw b;l=o.#n[s]=new e}o=l}if(o.#e!==void 0)throw b;o.#e=a?-1:n}buildRegExpStr(){let e=Object.keys(this.#n).sort(Ne).map(e=>{let t=this.#n[e],n=t.buildRegExpStr();return n===``?``:(typeof t.#t==`number`?`(${e})@${t.#t}`:Me.has(e)?`\\${e}`:e)+n}).filter(Boolean);return typeof this.#e==`number`&&this.#e!==-1&&e.unshift(`#${this.#e}`),e.length===0?``:e.length===1?e[0]:`(?:`+e.join(`|`)+`)`}},Fe=class{#e={varIndex:0};#t=new Pe;#n=0;paths=y();insert(e,t){if(t){this.#t.insert(e.split(``),0,[],this.#e,!0);return}let n=[],r=[],i=e;for(let e=0;;){let t=!1;if(i=i.replace(/\{[^}]+\}/g,n=>{let i=`@\\${e}`;return r[e]=[i,n],e++,t=!0,i}),!t)break}let a=i.match(/(?::[^\/]+)|(?:\/\*$)|./g)||[];for(let e=r.length-1;e>=0;e--){let[t]=r[e];for(let n=a.length-1;n>=0;n--)if(a[n].indexOf(t)!==-1){a[n]=a[n].replace(t,r[e][1]);break}}this.#t.insert(a,this.#n,n,this.#e,!1),this.paths[e]=[this.#n++,n]}buildRegExp(){let e=this.#t.buildRegExpStr();if(e===``)return[/^$/,[],[]];let t=0,n=[],r=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(e,i,a)=>i===void 0?(a===void 0||(r[Number(a)]=++t),``):(n[++t]=Number(i),`$()`)),[RegExp(`^${e}`),n,r]}},Ie=y();function Le(e){return Ie[e]??=RegExp(`^${e.replace(/\/:[^/{}]+(?:\{\[\^\/]\+})?(?=[/{]|$)|\/?\*$|([.\\+*[^\]$()?{}|])/g,(e,t)=>t?`\\${t}`:e===`/*`?je:e===`*`?`.*`:`/:${Ae}`)}$`)}function x(e,t){for(let n of Object.keys(e).sort((e,t)=>t.length-e.length))if(Le(n).test(t))return[...e[n]]}var Re=class{name=`RegExpRouter`;#e;#t;#n;constructor(){this.#e={ALL:y()},this.#t={ALL:y()},this.#n={ALL:new Fe}}#r(e,t){try{this.#n[e].insert(t,!/\*|\/:/.test(t))}catch(e){throw e===b?new Ce(t):e}}add(e,t,n){let r=this.#e,i=this.#t;if(!r)throw Error(Se);if(!r[e]){this.#n[e]=new Fe;for(let t of[r,i]){t[e]=y();for(let n in t.ALL)t[e][n]=[...t.ALL[n]],this.#r(e,n)}}t===`/*`&&(t=`*`);let a=e===`ALL`?Object.keys(r):[e];if(/\*$/.test(t)){let e=Le(t);for(let e of a)r[e][t]||(this.#r(e,t),r[e][t]=x(r[e],t)||x(r.ALL,t)||[]);for(let o of[r,i])for(let r of a)for(let i in o[r])e.test(i)&&o[r][i].push([n,t]);return}let o=oe(t)||[t];for(let e of o)for(let t of a)i[t][e]||(this.#r(t,e),i[t][e]=x(r[t],e)||x(r.ALL,e)||[]),i[t][e].push([n,e])}match=ke;buildAllMatchers(){let e=y();for(let t of Object.keys(this.#t))e[t]=this.#i(t);return this.#e=this.#t=this.#n=void 0,Ie=y(),e}#i(e){let t=this.#e[e],n=this.#t[e],r=this.#n[e],i=y(),a=[],[o,s,c]=r.buildRegExp();for(let e of[t,n])for(let t in e){let n=e[t],o=r.paths[t];o?a[o[0]]=n.map(([e,t])=>[e,r.paths[t][1].reduceRight((e,[t],n)=>(e[t]=c[o[1][n][1]],e),y())]):i[t]=[n.map(([e])=>[e,y()]),Oe]}return[o,s.map(e=>a[e]),i]}},ze=class{name=`SmartRouter`;#e=[];#t=[];constructor(e){this.#e=e.routers}add(e,t,n){if(!this.#t)throw Error(Se);this.#t.push([e,t,n])}match(e,t){if(!this.#t)throw Error(`Fatal error`);let n=this.#e,r=this.#t,i=n.length,a=0,o;for(;a<i;a++){let i=n[a];try{for(let e=0,t=r.length;e<t;e++)i.add(...r[e]);o=i.match(e,t)}catch(e){if(e instanceof Ce)continue;throw e}this.match=i.match.bind(i),this.#e=[i],this.#t=void 0;break}if(a===i)throw Error(`Fatal error`);return this.name=`SmartRouter + ${this.activeRouter.name}`,o}get activeRouter(){if(this.#t||this.#e.length!==1)throw Error(`No active router has been determined yet.`);return this.#e[0]}},S=y(),Be=0,Ve=class e{#e=[];#t=y();#n=[];#r;#i=S;insert(t,n,r){let i=this,a=m(n),o=new Set,s=0;for(let t of a){let n=a[++s],r=te(t,n)||(n===void 0&&t&&t.indexOf(`*`)===t.length-1?t:null),c=Array.isArray(r),l=c?r[0]:r||t,u=i.#t[l]||=new e;r&&!u.#r&&(u.#r=r,i.#n.push(u)),i=u,c&&o.add(r[1])}i.#e.push({[t]:{handler:r,possibleKeys:[...o],score:++Be}})}#a(e,t,n,r,i){for(let a=0,o=t.#e.length;a<o;a++){let o=t.#e[a],s=o[n]||o.ALL;if(s){s.params=y(),e.push(s);for(let e=0,t=s.possibleKeys.length;e<t;e++){let t=s.possibleKeys[e];s.params[t]=i?.[t]&&!e?i[t]:r[t]??i?.[t]}}}}search(e,t){let n=[];this.#i=S;let r=[this],i=p(t),a=[],o=i.length,s=null;for(let c=0;c<o;c++){let l=i[c],u=c===o-1,d=[];for(let f=0,p=r.length;f<p;f++){let p=r[f],m=p.#t[l];m&&(m.#i=p.#i,u?(m.#t[`*`]&&this.#a(n,m.#t[`*`],e,p.#i),this.#a(n,m,e,p.#i)):d.push(m));for(let r of p.#n){let f=r.#r,m=p.#i===S?{}:{...p.#i};if(typeof f==`string`){(f===`*`||l.startsWith(f.slice(0,-1)))&&(this.#a(n,r,e,p.#i),f===`*`&&(r.#i=m,d.push(r)));continue}let[,h,g]=f;if(l||g!==!0){if(g!==!0){if(!s){s=[];let e=+(t[0]===`/`);for(let t=0;t<o;t++)s[t]=e,e+=i[t].length+1}let l=t.slice(s[c]),u=g.exec(l);if(u){Object.hasOwn(m,h)||(m[h]=u[0]),this.#a(n,r,e,p.#i,m),u[0].length===l.length&&r.#t[`*`]&&this.#a(n,r.#t[`*`],e,p.#i,m);for(let e in r.#t){r.#i=m;let e=u[0].match(/\//g)?.length??0;(a[e]||=[]).push(r);break}continue}}(g===!0||g.test(l))&&(Object.hasOwn(m,h)||(m[h]=l),u?(this.#a(n,r,e,m,p.#i),r.#t[`*`]&&this.#a(n,r.#t[`*`],e,m,p.#i)):(r.#i=m,d.push(r)))}}}let f=a.shift();r=f?d.concat(f):d}return n[1]&&n.sort((e,t)=>e.score-t.score),[n.map(({handler:e,params:t})=>[e,t])]}},He=class{name=`TrieRouter`;#e=new Ve;add(e,t,n){for(let r of oe(t)||[t])this.#e.insert(e,r,n)}match(e,t){return this.#e.search(e,t)}},C=class extends De{constructor(e={}){super(e),this.router=e.router??new ze({routers:[new Re,new He]})}},Ue=e=>{let t={origin:`*`,allowMethods:[`GET`,`HEAD`,`PUT`,`POST`,`DELETE`,`PATCH`,`QUERY`],allowHeaders:[],exposeHeaders:[],...e},n=t.exposeHeaders?.length?t.exposeHeaders.join(`,`):void 0,r=t.allowHeaders?.length?t.allowHeaders.join(`,`):void 0,i=(e=>typeof e==`string`?e===`*`?()=>e:t=>e===t?t:null:typeof e==`function`?e:t=>e.includes(t)?t:null)(t.origin),a=(e=>{if(typeof e==`function`)return async(t,n)=>(await e(t,n)).join(`,`);if(Array.isArray(e)){let t=e.join(`,`);return()=>t}return()=>``})(t.allowMethods);return async function(e,o){function s(t,n){e.res.headers.set(t,n)}let c=await i(e.req.header(`origin`)||``,e);if(c&&s(`Access-Control-Allow-Origin`,c),t.credentials&&s(`Access-Control-Allow-Credentials`,`true`),n&&s(`Access-Control-Expose-Headers`,n),e.req.method===`OPTIONS`){t.origin!==`*`&&e.res.headers.append(`Vary`,`Origin`),t.maxAge!=null&&s(`Access-Control-Max-Age`,t.maxAge.toString());let n=await a(e.req.header(`origin`)||``,e);n&&s(`Access-Control-Allow-Methods`,n);let i=r;if(!i){let t=e.req.header(`Access-Control-Request-Headers`);t&&(i=t.split(`,`).map(e=>e.trim()).join(`,`))}return i&&(s(`Access-Control-Allow-Headers`,i),e.res.headers.append(`Vary`,`Access-Control-Request-Headers`)),e.res.headers.delete(`Content-Length`),e.res.headers.delete(`Content-Type`),new Response(null,{headers:e.res.headers,status:204,statusText:`No Content`})}await o(),t.origin!==`*`&&e.header(`Vary`,`Origin`,{append:!0})}};function We(){let{process:e,Deno:t}=globalThis;return!(typeof t?.noColor==`boolean`?t.noColor:e!==void 0&&`NO_COLOR`in e?.env)}async function Ge(){let{navigator:e}=globalThis;return!(e!==void 0&&e.userAgent===`Cloudflare-Workers`?await(async()=>{try{return`NO_COLOR`in((await import(`cloudflare:workers`)).env??{})}catch{return!1}})():!We())}var Ke=e=>{let[t,n]=[`,`,`.`];return e.map(e=>e.replace(/(\d)(?=(\d\d\d)+(?!\d))/g,`$1`+t)).join(n)},qe=e=>{let t=Date.now()-e;return Ke([t<1e3?t+`ms`:Math.round(t/1e3)+`s`])},Je=async e=>{if(await Ge())switch(e/100|0){case 5:return`\x1b[31m${e}\x1b[0m`;case 4:return`\x1b[33m${e}\x1b[0m`;case 3:return`\x1b[36m${e}\x1b[0m`;case 2:return`\x1b[32m${e}\x1b[0m`}return`${e}`};async function Ye(e,t,n,r,i=0,a){e(t===`<--`?`${t} ${n} ${r}`:`${t} ${n} ${r} ${await Je(i)} ${a}`)}var Xe=(e=console.log)=>async function(t,n){let{method:r,url:i}=t.req,a=i.slice(i.indexOf(`/`,8));await Ye(e,`<--`,r,a);let o=Date.now();await n(),await Ye(e,`-->`,r,a,t.res.status,qe(o))},Ze=n({CONS_STATUS:()=>W,HttpError:()=>at,ROLES:()=>F,SESSION_COOKIE:()=>P,STAFF_ROLES:()=>I,allSettings:()=>N,audit:()=>M,createSession:()=>tt,destroySession:()=>E,email:()=>V,fail:()=>k,hashPassword:()=>w,int:()=>U,isAdmin:()=>L,isAdvisor:()=>z,isEmail:()=>H,isStaff:()=>R,loadUser:()=>D,notify:()=>A,notifyStaff:()=>j,nowIso:()=>T,pad:()=>it,publicUser:()=>O,readSessionToken:()=>nt,setting:()=>rt,str:()=>B,verifyPassword:()=>et});function Qe(e){let t=new Uint8Array(e),n=``;for(let e=0;e<t.length;e++)n+=String.fromCharCode(t[e]);return btoa(n)}function $e(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}async function w(e){let t=crypto.getRandomValues(new Uint8Array(16)),n=await crypto.subtle.importKey(`raw`,new TextEncoder().encode(e),`PBKDF2`,!1,[`deriveBits`]),r=await crypto.subtle.deriveBits({name:`PBKDF2`,salt:t,iterations:15e3,hash:`SHA-256`},n,256);return`pbkdf2$15000$${Qe(t)}$${Qe(r)}`}async function et(e,t){try{let[n,r,i,a]=String(t).split(`$`);if(n!==`pbkdf2`)return!1;let o=$e(i),s=await crypto.subtle.importKey(`raw`,new TextEncoder().encode(e),`PBKDF2`,!1,[`deriveBits`]);return Qe(await crypto.subtle.deriveBits({name:`PBKDF2`,salt:o,iterations:Number(r),hash:`SHA-256`},s,256))===a}catch{return!1}}function T(){return new Date().toISOString().replace(`T`,` `).slice(0,19)}async function tt(e,t){let n=crypto.randomUUID().replace(/-/g,``)+crypto.randomUUID().replace(/-/g,``),r=new Date(Date.now()+2592e6).toISOString().replace(`T`,` `).slice(0,19);await e.env.DB.prepare(`INSERT INTO sessions (token, user_id, expires_at, user_agent) VALUES (?, ?, ?, ?)`).bind(n,t,r,B(e.req.header(`user-agent`),180)).run();let i=new URL(e.req.url).protocol===`https:`,a=[`${P}=${n}`,`Path=/`,`HttpOnly`,`SameSite=Lax`,`Max-Age=2592000`];return i&&a.push(`Secure`),e.header(`Set-Cookie`,a.join(`; `),{append:!0}),n}function nt(e){let t=e.req.header(`cookie`)||``;for(let e of t.split(`;`)){let[t,...n]=e.trim().split(`=`);if(t===`istishara_sid`)return n.join(`=`)}return null}async function E(e){let t=nt(e);t&&await e.env.DB.prepare(`DELETE FROM sessions WHERE token = ?`).bind(t).run(),e.header(`Set-Cookie`,`${P}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,{append:!0})}async function D(e){let t=nt(e);if(!t)return null;let n=await e.env.DB.prepare(`SELECT u.id, u.name, u.email, u.google_email, u.phone, u.city, u.role, u.speciality,
            u.active, u.frozen, u.freeze_reason, u.created_at, u.last_login, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = ?`).bind(t).first();return!n||new Date(String(n.expires_at).replace(` `,`T`)+`Z`).getTime()<Date.now()||!n.active||n.frozen?null:n}function O(e){return e?{id:e.id,name:e.name,email:e.email,googleEmail:e.google_email||null,phone:e.phone||``,city:e.city||``,role:e.role,speciality:e.speciality||``,roleLabel:F[e.role]?.label||e.role,roleIcon:F[e.role]?.icon||`fa-user`,isStaff:I.includes(e.role),isAdmin:e.role===`admin`,isAdvisor:e.role===`advisor`||e.role===`expert`,createdAt:e.created_at}:null}function k(e,t,n=400,r={}){return e.json({ok:!1,error:t,...r},n)}async function A(e,t,n,r,i=null,a=`info`){if(t)try{await e.prepare(`INSERT INTO notifications (user_id, title, body, link, kind, created_at) VALUES (?, ?, ?, ?, ?, ?)`).bind(t,n,r||null,i,a,T()).run()}catch(e){console.error(`notify`,e.message)}}async function j(e,t,n,r,i=`info`){let a=await e.prepare(`SELECT id FROM users WHERE role IN ('admin','advisor','expert') AND active = 1 AND frozen = 0`).all(),o=0;for(let s of a.results||[])await A(e,s.id,t,n,r,i),o++;return o}async function M(e,t,n,r,i,a){try{await e.prepare(`INSERT INTO audit_log (actor_id, action, entity, entity_id, meta, created_at) VALUES (?, ?, ?, ?, ?, ?)`).bind(t||null,n,r||null,i==null?null:String(i),a?JSON.stringify(a):null,T()).run()}catch(e){console.error(`audit`,e.message)}}async function rt(e,t,n=``){try{let r=await e.prepare(`SELECT value FROM settings WHERE key = ?`).bind(t).first();return r?r.value:n}catch{return n}}async function N(e){let t=await e.prepare(`SELECT key, value FROM settings`).all(),n={};for(let e of t.results||[])n[e.key]=e.value;return n}var P,F,I,L,R,z,B,V,H,U,it,at,W,G=t((()=>{P=`istishara_sid`,F={admin:{label:`المدير`,icon:`fa-user-shield`,short:`إدارة`},advisor:{label:`مستشار`,icon:`fa-user-tie`,short:`استشارة`},expert:{label:`خبير`,icon:`fa-microscope`,short:`خبرة`},client:{label:`زبون`,icon:`fa-user`,short:`زبون`}},I=[`admin`,`advisor`,`expert`],L=e=>!!e&&e.role===`admin`,R=e=>!!e&&I.includes(e.role),z=e=>!!e&&(e.role===`advisor`||e.role===`expert`),B=(e,t=500)=>String(e??``).trim().slice(0,t),V=e=>B(e,160).toLowerCase(),H=e=>/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(String(e||``)),U=(e,t=0)=>{let n=Number(e);return Number.isFinite(n)?Math.trunc(n):t},it=(e,t=4)=>String(e).padStart(t,`0`),at=class extends Error{constructor(e,t){super(t),this.status=e}},W={new:`جديدة`,open:`قيد المعالجة`,review:`بانتظار مراجعة المدير`,answered:`تم الرد — بانتظار الأداء`,paid:`مدفوعة — متاحة للمستشارين`,assigned:`موكّلة لمستشار`,closed:`مغلقة`,archived:`مؤرشفة`,cancelled:`ملغاة`}}));G();var ot=[`CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now'))
  )`,`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    google_email TEXT,
    phone TEXT,
    city TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'client',
    speciality TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    frozen INTEGER NOT NULL DEFAULT 0,
    freeze_reason TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    last_login TEXT
  )`,`CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL,
    user_agent TEXT
  )`,`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    fee INTEGER NOT NULL DEFAULT 3000,
    icon TEXT,
    sort INTEGER DEFAULT 0
  )`,`CREATE TABLE IF NOT EXISTS consultations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    client_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal',
    status TEXT NOT NULL DEFAULT 'new',
    fee INTEGER NOT NULL DEFAULT 0,
    payment_required INTEGER NOT NULL DEFAULT 1,
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    assigned_advisor_id INTEGER,
    answered_by INTEGER,
    manager_note TEXT,
    review_note TEXT,
    claimed_by INTEGER,
    rating INTEGER,
    feedback TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    answered_at TEXT,
    sent_at TEXT,
    closed_at TEXT,
    last_message_at TEXT
  )`,`CREATE INDEX IF NOT EXISTS idx_cons_client ON consultations(client_id)`,`CREATE INDEX IF NOT EXISTS idx_cons_status ON consultations(status)`,`CREATE INDEX IF NOT EXISTS idx_cons_advisor ON consultations(assigned_advisor_id)`,`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    consultation_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    body TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'text',
    visibility TEXT NOT NULL DEFAULT 'client',
    created_at TEXT DEFAULT (datetime('now')),
    edited_at TEXT,
    edited_by INTEGER,
    deleted_at TEXT,
    deleted_by INTEGER,
    delivered_at TEXT,
    read_at TEXT
  )`,`CREATE INDEX IF NOT EXISTS idx_msg_cons ON messages(consultation_id, id)`,`CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    consultation_id INTEGER NOT NULL,
    client_id INTEGER NOT NULL,
    amount INTEGER NOT NULL,
    method TEXT NOT NULL DEFAULT 'bank_transfer',
    reference TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_by INTEGER,
    confirmed_by INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    confirmed_at TEXT
  )`,`CREATE TABLE IF NOT EXISTS receipts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    serial TEXT UNIQUE NOT NULL,
    verify_code TEXT UNIQUE NOT NULL,
    consultation_id INTEGER NOT NULL,
    client_id INTEGER NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'issued',
    payload_hash TEXT NOT NULL,
    signature TEXT NOT NULL,
    issued_by INTEGER,
    issued_at TEXT DEFAULT (datetime('now')),
    revoked_at TEXT,
    note TEXT
  )`,`CREATE INDEX IF NOT EXISTS idx_receipts_cons ON receipts(consultation_id)`,`CREATE INDEX IF NOT EXISTS idx_receipts_client ON receipts(client_id)`,`CREATE TABLE IF NOT EXISTS laws (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_slug TEXT,
    title TEXT NOT NULL,
    reference TEXT,
    summary TEXT,
    body TEXT,
    tags TEXT,
    verified INTEGER NOT NULL DEFAULT 0,
    sort INTEGER DEFAULT 0,
    updated_by INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )`,`CREATE TABLE IF NOT EXISTS petition_templates (
    slug TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    body TEXT NOT NULL,
    sort INTEGER DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  )`,`CREATE TABLE IF NOT EXISTS petitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    client_id INTEGER NOT NULL,
    consultation_id INTEGER,
    template_slug TEXT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )`,`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    link TEXT,
    kind TEXT DEFAULT 'info',
    read_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )`,`CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, read_at)`,`CREATE TABLE IF NOT EXISTS presence (
    user_id INTEGER PRIMARY KEY,
    last_seen TEXT NOT NULL
  )`,`CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER,
    action TEXT NOT NULL,
    entity TEXT,
    entity_id TEXT,
    meta TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )`,`CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`],st={office_name:`مكتب الاستشارات القانونية`,office_short:`استشارة اونلاين`,office_tagline:`استشارات قانونية من المكتب إلى بيتك`,office_phone:`+213 550 12 34 56`,office_phone2:`+213 21 00 00 00`,office_whatsapp:`+213 550 12 34 56`,office_email:`contact@istishara.dz`,office_address:`شارع ديدوش مراد، رقم 12، الجزائر العاصمة`,office_city:`الجزائر العاصمة`,office_hours:`الأحد — الخميس: 09:00 إلى 17:00`,office_legal:`السجل التجاري: 00/00-1234567 B 21`,currency:`DZD`,currency_symbol:`د.ج`,allow_registration:`1`,announcement:`قانون الإجراءات الجزائية وقانون حماية المستهلك وقمع الغش متوفرة الآن في مكتبة القوانين.`,default_fee:`3000`,payment_bank_name:`بنك الجزائر الخارجي (BEA)`,payment_account:`002 00123 4567890123 45`,payment_iban:`DZ59 0020 0123 4567 8901 2345`,payment_note:`بعد التحويل، أرسل مرجع العملية أو صورة الوصل عبر المحادثة لتأكيد الدفع واستخراج وصل الحقوق.`},ct=[[`penal`,`القضاء الجزائي`,`الشكاوى، الجنح، الجنايات، الحبس الاحتياطي، الطعون. مقتبس من قانون الإجراءات الجزائية وقانون العقوبات.`,6e3,`fa-gavel`,1],[`consumer`,`حماية المستهلك وقمع الغش`,`المنتوجات الفاسدة، الغش التجاري، الضمان، الإرجاع، التعويض.`,4e3,`fa-cart-shopping`,2],[`civil`,`القسم المدني`,`العقود، الالتزامات، الديون، المسؤولية المدنية، التعويض عن الضرر.`,4500,`fa-file-contract`,3],[`real-estate`,`القسم العقاري`,`الشهر العقاري، الملكية، الشفعة، الإيجار، النزاعات العقارية.`,5500,`fa-house-chimney`,4],[`family`,`شؤون الأسرة`,`الزواج، الطلاق، النفقة، الحضانة، الميراث — قانون الأسرة.`,4e3,`fa-users`,5],[`commercial`,`القانون التجاري`,`تأسيس الشركات، الشيكات، الأوراق التجارية، التسوية القضائية.`,6e3,`fa-briefcase`,6],[`labor`,`قانون العمل`,`التسريح التعسفي، الأجور، العقود، الضمان الاجتماعي.`,4e3,`fa-helmet-safety`,7],[`administrative`,`القضاء الإداري`,`قرارات الإدارة، التظلم، اللجوء للقضاء الإداري — قانون الإجراءات المدنية والإدارية.`,5e3,`fa-building-columns`,8]],lt=[{slug:`penal`,title:`قانون الإجراءات الجزائية — أحكام أساسية`,ref:`الأمر 66-155 المعدّل والمتمّم`,summary:`يتضمن قانون الإجراءات الجزائية الجزائري القواعد المنظمة للتحقيق، والمتابعة، والمحاكمة، وطرق الطعن، وحقوق الدفاع، والحبس الاحتياطي.`,body:`مادة 11: الدعوى العمومية تُحرّكها النيابة العامة، ومع ذلك يمكن تحريكها من المضرور في الحالات التي ينص عليها القانون.

مادة 12: تتلقى النيابة العامة الشكاوى والتبليغات، وتقدّر ما يترتب عليها من إجراءات.

مادة 51: ضباط الشرطة القضائية يتلقون الشكاوى والتبليغات ويجرون التحريات الأولية، ويكونون تحت إشراف النيابة العامة.

مادة 73: لا يجوز ضبط الشخص الموجود في محل التوقيف للنظر أكثر من 48 ساعة، ولا يمكن تمديد هذه المدة إلا بإذن مكتوب من وكيل الجمهورية لمدة مماثلة، مع إعلام الشخص بأسباب التوقيف وحقوقه.

مادة 4: تكرّس القاعدة المنعكسة عن مبدأ شرعية الجرائم والعقوبات: لا جريمة ولا عقوبة بدون نص قانوني.

ملاحظة: النص الكامل والمرقّم يُراجع في الجريدة الرسمية؛ هذا ملخص للاستئناس يمكن للمدير تصحيحه أو تتميمه.`,tags:`إجراءات جزائية,توقيف,نيابة عامة,حبس`},{slug:`penal`,title:`قانون العقوبات — المسؤولية الجزئية والمخالفات`,ref:`الأمر 66-156 المعدّل`,summary:`يحدد القانون الجزائي الجزائري الجرائم والعقوبات، والأركان العامة للمسؤولية الجزئية، وظروف التشديد والتخفيف.`,body:`مادة 1: لا يُعاقب على فعل أو امتناع إلا إذا كان جريمة بمقتضى نص قانوني سابق الوجود.

مادة 3: العقوبات الأصلية في مواد الجنح: الحبس والغرامة.

مادة 7: العقوبات التكميلية تشمل على الخصوص الحرمان من حقوق معينة، ومراقبة السلوك.

مادة 31: لا يسأل جزائياً من كان غير مميّز، أو في حالة جنون، وقت ارتكاب الفعل.

الملاحظة: الاطلاع على النص الرسمي ضروري في كل حالة لأن النصوص المعدّلة تتغير؛ المدير يستطيع تحديث هذه المادة.`,tags:`عقوبات,جنح,جنايات,مسؤولية`},{slug:`consumer`,title:`قانون حماية المستهلك`,ref:`القانون 09-03 المعدّل بالقانون 18-05`,summary:`يحمي المستهلك من المنتوجات والخدمات غير المطابقة، ويُكفل له حق الإعلام والسلامة والضمان والتعويض.`,body:`مادة 1: يهدف هذا القانون إلى تأطير استهلاك المنتجات والخدمات وحماية المستهلك وصحته وسلامته الشرعية.

مادة 3: للمستهلك الحق في أن يكون مُمَوَّنًا بمنتوجات وخدمات مطابقة وتشكل الخطر عليه إلا في الحدود المتعارف عليها.

مادة 6: يجب على المتدخل أن يُعلم المستهلك بخصائص المنتوج أو الخدمة وبالتعريف الكامل للمتعامل وتكلفة الخدمة.

مادة 15: المنتوج أو الخدمة غير المطابقة تُعطي المستهلك حق الإرجاع أو الاستبدال أو التعويض حسب الحالة.

مادة 34: تُنشأ جمعيات لحماية المستهلك وتُمارس حق التعويض المادي والمعنوي عن الأضرار.

ملاحظة: مواد الإحالة والغرامات تتغير بالتنقيح؛ يُراجع النص الرسمي. المدير يمكنه إضافة المواد بالتفصيل.`,tags:`حماية المستهلك,ضمان,منتج,تعويض`},{slug:`consumer`,title:`قمع الغش وقواعد الممارسات التجارية`,ref:`القانون 04-02 + النصوص المتعلقة بقمع الغش`,summary:`يعاقب على الغش في المنتوجات وممارسات التحايل على المستهلك في الفاتورة والأسعار والإشهار والوزن.`,body:`يُمنع عرض أو بيع منتجات فاسدة أو مغشوشة، أو إخفاء معلومات أساسية عن المستهلك.

يُمنع الإشهار الكاذب والإشهار المضلل الذي يوهم المستهلك بخصائص غير موجودة في المنتوج.

يُمنع استعمال بطاقات الأسعار بصورة مضللة أو رفض تسليم الفاتورة وفق الشروط القانونية.

يُمنع الغش في الوزن والمقياس والكيماويات المضافة.

العقوبات: غرامات مالية، وفي حالة العود أو الضرر الجسيم يمكن أن تصل إلى الحبس، مع إمكانية الغلق الإداري للمحل ومصادرة المنتوجات.

حق المستهلك: تقديم شكوى إلى مصالح قمع الغش (مديرية التجارة) وطلب التعويض أمام الجهات القضائية.`,tags:`قمع الغش,تجارة,فاتورة,غرامة,إشهار`},{slug:`civil`,title:`القانون المدني — الالتزامات والعقود`,ref:`الأمر 75-58 المعدّل`,summary:`ينظّم القانون المدني مصادر الالتزام (العقد، المسؤولية)، وآثار الالتزامات، وأحكام الملكية والحقوق العينية.`,body:`مادة 54: العقد شريعة المتعاقدين؛ فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين أو وفق ما يقرره القانون.

مادة 106: العقد هو توافق إرادتين أو أكثر على إنشاء التزام أو نقله أو تعديله أو إنهائه.

مادة 107: يجب تنفيذ العقد وفق ما اشتمل عليه وبطريقة تتفق مع ما يفرضه حسن النية.

مادة 124: كل من تسبب بخطئه في إلحاق ضرر بالغير يُلزم بالتعويض.

مادة 138: يُقدّر الضرر بكل ما لحق الدائن من خسارة حقيقية وما فاته من كسب، ما دام ذلك نتيجة طبيعية لعدم الوفاء.

مادة 674: حق الملكية هو حق مطلق ومؤقت على الأشياء، يخوّل صاحبه استعمالها واستغلالها والتصرف فيها.

مادة 827: الشفعة رخصة لصاحب الحق في الأخذ بالشفعة عند بيع العقار المشترك.

ملاحظة: المادة 54 و106 و124 من أكثر المواد استعمالاً في النزاعات؛ تحقق من الترقيم في النص الرسمي.`,tags:`عقود,مسؤولية,تعويض,ملكية,شفعة`},{slug:`family`,title:`قانون الأسرة — الزواج والطلاق والنفقة`,ref:`القانون 84-11 المعدّل`,summary:`ينظّم قانون الأسرة الجزائري الزواج والطلاق والخلع والنفقة والحضانة والميراث.`,body:`مادة 4: الزواج رابطة قانونية بين الرجل والمرأة تُنشأ بالرضا وبإبرام العقد أمام الموثق أو ضابط الحالة المدنية.

مادة 13: للمرأة الحق في المهر، ويُحدّده العقد بالتراضي.

مادة 53: الطلاق حلّ عقد الزواج، ويمكن أن يقع بالتراضي أو بطلب من الزوج أو الزوجة وفق الحالات المقررة.

مادة 62: الحضانة حق للطفل، وتُمنح للأم ثم للأب ثم للجدة حسب ترتيب القانون.

مادة 74: تجب النفقة على الزوج لزوجته، وعلى الأقارب بحسب الحاجة والقدرة.

ملاحظة: مسائل الأسرة تُعرض وجوباً على محكمة شؤون الأسرة، مع محاولة الصلح أولاً.`,tags:`أسرة,طلاق,نفقة,حضانة,مهر`},{slug:`commercial`,title:`القانون التجاري — السجل التجاري والشيك`,ref:`الأمر 75-59 المعدّل`,summary:`ينظّم القانون التجاري صفة التاجر، السجل التجاري، الشركات، الأوراق التجارية ومنها الشيك.`,body:`مادة 1: التاجر هو من يمارس الأعمال التجارية على وجه الاحتراف واسمه مسجل في السجل التجاري.

يُمنع إصدار شيك بدون رصيد كافٍ؛ ويُعاقب على إصدار الشيك دون رصيد بعقوبات مالية وقد تصل إلى الحبس مع إمكانية التعويض للمستفيد.

الشيك يُدفع بمجرد الاطلاع؛ وعدم الدفع يفتح للمستفيد طريق الإنذار ثم الشكوى.

تأسيس الشركة: يُشترط إيداع رأس المال، تحرير القانون الأساسي، والشهر في النشرة الرسمية للإعلانات القانونية.

ملاحظة: الأحكام المرقّمة للشيك وقع تنقيحها؛ يُراجع النص الرسمي.`,tags:`تجاري,شيك,شركة,سجل تجاري`},{slug:`labor`,title:`قانون العلاقات الفردية للعمل`,ref:`القانون 90-11 المعدّل`,summary:`يحمي العامل ويؤطر عقد العمل والأجر ومدة العمل والتسريح والتعويضات.`,body:`كل عامل له الحق في أجر لا يقل عن الأجر الوطني الأدنى المضمون (SNMG).

لا يجوز التسريح إلا في الحالات المحددة قانوناً وبإجراءات مسبقة (إشعار، سماع العامل).

للعامل المسرّح تعسفياً الحق في التعويض عن الضرر وعن مدة الأقدمية.

مدة العمل القانونية 40 ساعة أسبوعياً في القطاعات غير المحددة بنظام خاص.

ملاحظة: تحقق من الترقيم المحدّث في النص الرسمي.`,tags:`عمل,تسريح,أجر,SNMG`},{slug:`administrative`,title:`قانون الإجراءات المدنية والإدارية — مبادئ`,ref:`القانون 08-09`,summary:`ينظّم سير الدعوى أمام المحاكم الإدارية والعادية، الاختصاص، التبليغ، وطرق الطعن.`,body:`يجب على المدعي أن يثبت صفته ومصلحته قبل رفع الدعوى.

الطعن في القرار الإداري: التظلم الإداري المسبق إلزامي في بعض الحالات؛ ويُرفع الطعن أمام الغرفة الإدارية المختصة داخل الأجل المحدد قانوناً.

التبليغ الصحيح شرط لصحة الإجراءات؛ التبليغ الخاطئ قد يسبب بطلان الإجراء.

ملاحظة: الآجال تتغير حسب نوع النزاع؛ يُراجع النص الرسمي.`,tags:`إداري,طعن,تظلم,تبليغ`}],ut=[[`complaint`,`عريضة شكوى لدى وكيل الجمهورية`,`شكوى جزائية موجهة إلى وكيل الجمهورية المختص إقليمياً.`,`إلى السيد وكيل الجمهورية لدى محكمة ............

الموضوع: شكوى مع طلب التعويض

المشكي: السيد(ة) ..............، المولود(ة) في ..............، الحامل لبطاقة التعريف الوطنية رقم ............، الساكن(ة) بـ ..............

المشكو ضده: السيد(ة) ..............، الساكن(ة) بـ ..............

الوقائع:
بتاريخ .............. تعرضت لـ .............. (اسرد الوقائع بدقة: التاريخ، المكان، الأشخاص، ما قيل وما وقع).

الأضرار:
نتج عن ذلك ............ (ضرر مادي/جسدي/معنوي) تقدر بـ .............. د.ج.

الطلبات:
- قبول هذه الشكوى شكلاً.
- فتح تحقيق قضائي وسماع المشكو ضده.
- إحالة المشكو ضده على المحكمة المختصة ومعاقبته قانوناً.
- الحكم لي بتعويض عن الضرر.

وتفضلوا بقبول فائق عبارات التقدير.

المشكي
.................... في ......../......../.........`,1],[`consumer-complaint`,`شكوى حماية المستهلك / قمع الغش`,`إشعار وشكوى إلى مديرية التجارة وطلب إرجاع أو تعويض.`,`إلى السيد مدير التجارة لولاية ..............

الموضوع: شكوى ضد متعامل اقتصادي مخالف لقانون حماية المستهلك وقمع الغش

المشتكي: .............. الهاتف: ..............

المتعامل: .............. العنوان: ..............

الوقائع:
قمت بشراء .............. بتاريخ .............. بثمن .............. د.ج من ................
وقد تبين أن المنتوج .............. (فاسد / غير مطابق / مغشوش / ناقص المعلومات).

المحاولات الودية:
تواصلت مع المتعامل في .............. دون نتيجة.

الطلبات:
- معاينة المنتوج والفاتورة.
- اتخاذ الإجراءات القانونية ضد المتعامل المخالف.
- تمكيني من استرجاع المبلغ أو التعويض.

المرفقات: صورة الفاتورة، صورة المنتوج، إثبات التواصل.

المشتكي
.................... في ......../......../.........`,2],[`claim`,`عريضة مطالبة بدين`,`مطالبة ودية ثم قضائية باسترجاع مبلغ مالي.`,`إلى السيد رئيس المحكمة المختصة

المدعي: .............. الساكن بـ ..............

المدعى عليه: .............. الساكن بـ ..............

الموضوع: مطالبة بأداء مبلغ .............. د.ج

الوقائع:
بتاريخ .............. أقرضت / تعاملت مع المدعى عليه بمبلغ .............. د.ج على أن يُرجِعَه في ..............
وقد امتنع عن الوفاء رغم المطالبات المتكررة بتاريخ ..............

الأساس القانوني:
المادتان 106 و124 من القانون المدني — العقد شريعة المتعاقدين، وكل إخلال به يوجب التعويض.

الطلبات:
- إلزام المدعى عليه بأداء المبلغ .............. د.ج.
- إلزامه بالفوائد القانونية من تاريخ المطالبة.
- تحميله المصاريف القضائية.

المرفقات: إثبات الدين، المطالبات.

المدعي
.................... في ......../......../.........`,3],[`appeal`,`عريضة استئناف`,`استئناف حكم صادر عن المحكمة الابتدائية.`,`إلى السيد رئيس الغرفة / مجلس قضاء ..............

المستأنف: .............. الساكن بـ ..............
المستأنف عليه: .............. الساكن بـ ..............

الحكم المستأنف: الحكم الصادر بتاريخ .............. تحت رقم .............. عن محكمة ..............

الموضوع: استئناف الحكم المذكور

الأسباب:
1- ........... (خطأ في تطبيق القانون / خطأ في تقدير الوقائع).
2- ...........

الطلبات:
- قبول الاستئناف شكلاً وأصلاً.
- إلغاء الحكم المستأنف والحكم من جديد بما يخدم مصلحة المستأنف.
- تحميل المستأنف عليه المصاريف.

المستأنف
.................... في ......../......../.........`,4],[`admin`,`تظلم إداري`,`تظلم مسبق قبل الطعن أمام القضاء الإداري.`,`إلى السيد .............. (السلطة الإدارية المختصة)

الموضوع: تظلم إداري ضد القرار رقم .............. المؤرخ في ..............

المتظلم: .............. الساكن بـ ..............

الوقائع:
صدر القرار المذكور بتاريخ .............. يقضي بـ .............. وقد تبليغت به بتاريخ ..............

الأسباب:
القرار مخالف للقانون لـ .............. (عدم الاختصاص / مخالفة الشكل / عيب في السبب / مخالفة القانون).

الطلبات:
- إلغاء القرار المطعون فيه.
- تمكيني من الحق المطلوب ..............

المرفقات: نسخة القرار، إثبات التبليغ.

المتظلم
.................... في ......../......../.........`,5],[`labor`,`مطالبة بالتسريح التعسفي`,`شكوى ومطالبة أمام مفتشية العمل ثم المحكمة الاجتماعية.`,`إلى السيد مفتش العمل / رئيس المحكمة الاجتماعية

المدعي: ..............، كان يشغل منصب .............. لدى .............. من .............. إلى ..............

الموضوع: تسريح تعسفي ومطالبة بالتعويض

الوقائع:
بتاريخ .............. تم تسريحي من منصبي دون إشعار مسبق ودون إجراء السماع القانوني، ودون سبب مشروع.

الأساس القانوني:
القانون 90-11 المتعلق بالعلاقات الفردية للعمل.

الطلبات:
- إثبات الطابع التعسفي للتسريح.
- الحكم بالتعويض عن الضرر وعن الأقدمية.
- تسليم شهادة العمل والمستحقات.

المدعي
.................... في ......../......../.........`,6]],K=false;async function dt(e){for(let t of ot)try{await e.prepare(t).run()}catch(e){console.error(`schema`,e.message)}for(let[t,n]of Object.entries(st))await e.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`).bind(t,String(n)).run();for(let[t,n,r,i,a,o]of ct)await e.prepare(`INSERT INTO categories (slug, name, description, fee, icon, sort) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING`).bind(t,n,r,i,a,o).run();for(let[t,n,r,i,a]of ut)await e.prepare(`INSERT INTO petition_templates (slug, title, description, body, sort) VALUES (?, ?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING`).bind(t,n,r,i,a).run();let t=await e.prepare(`SELECT COUNT(*) AS c FROM laws`).first();if(!t||Number(t.c)===0){let t=1;for(let n of lt)await e.prepare(`INSERT INTO laws (category_slug, title, reference, summary, body, tags, verified, sort)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`).bind(n.slug,n.title,n.ref,n.summary,n.body,n.tags,t++).run()}if(!await e.prepare(`SELECT id FROM users WHERE role = 'admin' LIMIT 1`).first()){let{hashPassword:t}=await Promise.resolve().then(()=>(G(),Ze));for(let[n,r,i,a,o]of[[`مدير الشركة`,`admin@istishara.dz`,`Admin@2026`,`admin`,null],[`المستشار القانوني`,`advisor@istishara.dz`,`Advisor@2026`,`advisor`,`القانون المدني والعقاري`],[`زبون تجريبي`,`client@istishara.dz`,`Client@2026`,`client`,null]]){let s=await t(i);await e.prepare(`INSERT OR IGNORE INTO users (name, email, password_hash, role, speciality, city) VALUES (?, ?, ?, ?, ?, ?)`).bind(n,r,s,a,o,`الجزائر العاصمة`).run()}}}async function q(e){if(K)return;await dt(e);K=true}var J=new C;J.post(`/register`,async e=>{if(await q(e.env.DB),await rt(e.env.DB,`allow_registration`,`1`)!==`1`)return k(e,`التسجيل متوقف حالياً. تواصل مع الإدارة مباشرة.`,403);let t=await e.req.json().catch(()=>({})),n=B(t.name,120),r=V(t.email),i=String(t.password||``),a=B(t.phone,30),o=B(t.city,60),s=V(t.googleEmail||``);if(n.length<3)return k(e,`الاسم الكامل مطلوب (3 أحرف على الأقل)`);if(!H(r))return k(e,`البريد الإلكتروني غير صحيح`);if(i.length<6)return k(e,`كلمة المرور يجب أن تكون 6 أحرف على الأقل`);if(a&&!/^[+0-9\s()-]{8,20}$/.test(a))return k(e,`رقم الهاتف غير صحيح`);if(s&&!H(s))return k(e,`بريد Gmail غير صحيح`);if(await e.env.DB.prepare(`SELECT id FROM users WHERE email = ?`).bind(r).first())return k(e,`هذا البريد مسجل مسبقاً. جرّب تسجيل الدخول.`,409);let c=await w(i),l=(await e.env.DB.prepare(`INSERT INTO users (name, email, google_email, phone, city, password_hash, role)
     VALUES (?, ?, ?, ?, ?, ?, 'client')`).bind(n,r,s||null,a||null,o||null,c).run()).meta.last_row_id;await tt(e,l),await A(e.env.DB,l,`مرحباً بك`,`تم إنشاء حسابك. يمكنك الآن تقديم أول استشارة قانونية.`,`#/new`,`success`),await M(e.env.DB,l,`user.register`,`user`,l);let u=await e.env.DB.prepare(`SELECT * FROM users WHERE id = ?`).bind(l).first();return e.json({ok:!0,user:O(u)})}),J.post(`/login`,async e=>{await q(e.env.DB);let t=await e.req.json().catch(()=>({})),n=V(t.email),r=String(t.password||``);if(!n||!r)return k(e,`أدخل البريد الإلكتروني وكلمة المرور`);let i=await e.env.DB.prepare(`SELECT id, name, email, google_email, phone, city, role, speciality, active, frozen,
            freeze_reason, created_at, password_hash
       FROM users WHERE email = ? OR google_email = ?`).bind(n,n).first();return i?await et(r,i.password_hash)?i.active?i.frozen?k(e,`الحساب مجمّد. السبب: ${i.freeze_reason||`غير محدد`}`,403):(await e.env.DB.prepare(`UPDATE users SET last_login = ? WHERE id = ?`).bind(T(),i.id).run(),await tt(e,i.id),await M(e.env.DB,i.id,`user.login`,`user`,i.id),delete i.password_hash,e.json({ok:!0,user:O(i)})):k(e,`الحساب معطّل. تواصل مع إدارة المكتب.`,403):k(e,`البريد الإلكتروني أو كلمة المرور غير صحيحة`,401):(await w(`timing-equalizer`),k(e,`البريد الإلكتروني أو كلمة المرور غير صحيحة`,401))}),J.post(`/logout`,async e=>(await E(e),e.json({ok:!0}))),J.get(`/me`,async e=>{let t=await D(e);return e.json({ok:!0,user:O(t)})}),J.put(`/me`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await e.req.json().catch(()=>({})),r=B(n.name??t.name,120),i=B(n.phone??t.phone??``,30),a=B(n.city??t.city??``,60);if(r.length<3)return k(e,`الاسم الكامل مطلوب`);if(await e.env.DB.prepare(`UPDATE users SET name = ?, phone = ?, city = ? WHERE id = ?`).bind(r,i||null,a||null,t.id).run(),n.password){let r=String(n.password);if(r.length<6)return k(e,`كلمة المرور الجديدة قصيرة (6 أحرف على الأقل)`);if(!n.currentPassword)return k(e,`أدخل كلمة المرور الحالية`);let i=await e.env.DB.prepare(`SELECT password_hash FROM users WHERE id = ?`).bind(t.id).first();if(!await et(String(n.currentPassword),i.password_hash))return k(e,`كلمة المرور الحالية غير صحيحة`,403);await e.env.DB.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).bind(await w(r),t.id).run()}return await M(e.env.DB,t.id,`user.update_self`,`user`,t.id),e.json({ok:!0})}),J.post(`/link-email`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await e.req.json().catch(()=>({})),r=V(n.gmail);if(!H(r))return k(e,`أدخل بريد Gmail صحيح`);if(!/@gmail\.com$|@googlemail\.com$/i.test(r))return k(e,`يجب أن يكون البريد من Gmail`);await e.env.DB.prepare(`INSERT INTO app_meta (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`).bind(`link_request:${t.id}`,JSON.stringify({gmail:r,at:T(),name:t.name})).run();let i=await e.env.DB.prepare(`SELECT id FROM users WHERE role = 'admin' AND active = 1`).all();for(let n of i.results||[])await A(e.env.DB,n.id,`طلب ربط بريد Gmail`,`${t.name} يطلب ربط حسابه بالبريد ${r}`,`#/admin/users`,`account`);return e.json({ok:!0,message:`تم إرسال طلب الربط إلى المدير للموافقة.`})}),J.post(`/logout-all`,async e=>{let t=await D(e);return t?(await e.env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(t.id).run(),await E(e),e.json({ok:!0})):k(e,`يجب تسجيل الدخول`,401)}),G();var Y=new C,ft=`
  SELECT c.*, cat.name AS cat_name, cat.icon AS cat_icon, cat.slug AS cat_slug,
         cl.name AS client_name, cl.email AS client_email, cl.phone AS client_phone, cl.city AS client_city,
         ad.name AS advisor_name, ad.role AS advisor_role, ad.speciality AS advisor_speciality,
         ab.name AS answered_name
    FROM consultations c
    LEFT JOIN categories cat ON cat.id = c.category_id
    LEFT JOIN users cl ON cl.id = c.client_id
    LEFT JOIN users ad ON ad.id = c.assigned_advisor_id
    LEFT JOIN users ab ON ab.id = c.answered_by
`;function X(e,t){return e?{id:e.id,code:e.code,subject:e.subject,body:e.body,status:e.status,statusLabel:W[e.status]||e.status,priority:e.priority,priorityLabel:{normal:`عادية`,high:`مرتفعة`,urgent:`مستعجلة`}[e.priority]||`عادية`,fee:Number(e.fee||0),feeLabel:`${new Intl.NumberFormat(`fr-DZ`).format(Number(e.fee||0))} ${t?.currency_symbol||`د.ج`}`,paymentRequired:!!e.payment_required,paymentStatus:e.payment_status,rating:e.rating,feedback:e.feedback||``,managerNote:e.manager_note||``,category:{id:e.category_id,name:e.cat_name||``,icon:e.cat_icon||`fa-folder`,slug:e.cat_slug||``},client:{id:e.client_id,name:e.client_name||``,email:e.client_email||``,phone:e.client_phone||``,city:e.client_city||``},advisor:e.assigned_advisor_id?{id:e.assigned_advisor_id,name:e.advisor_name||``,role:e.advisor_role,speciality:e.advisor_speciality||``}:null,answeredBy:e.answered_name||null,createdAt:e.created_at,updatedAt:e.updated_at,answeredAt:e.answered_at,sentAt:e.sent_at,closedAt:e.closed_at,lastMessageAt:e.last_message_at}:null}async function pt(e){let t=await e.prepare(`SELECT key, value FROM settings`).all(),n={};for(let e of t.results||[])n[e.key]=e.value;return n}async function mt(e,t){return e?L(e)||t.client_id===e.id?!0:z(e)?t.assigned_advisor_id===e.id||![`new`,`review`].includes(t.status)&&!!(t.status===`open`&&!t.assigned_advisor_id||[`paid`,`answered`].includes(t.status)):!1:!1}Y.get(`/categories`,async e=>{await q(e.env.DB);let t=await e.env.DB.prepare(`SELECT * FROM categories ORDER BY sort, id`).all();return e.json({ok:!0,categories:t.results||[]})}),Y.get(`/`,async e=>{await q(e.env.DB);let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await pt(e.env.DB),r=e.req.query(`scope`)||``,i=e.req.query(`status`)||``,a=B(e.req.query(`q`)||``,80),o=[],s=[];t.role===`client`?(o.push(`c.client_id = ?`),s.push(t.id)):z(t)&&!r?(o.push(`(
      (c.status IN ('paid','answered','closed') ) OR
      (c.status = 'open' AND (c.assigned_advisor_id = ? OR c.assigned_advisor_id IS NULL)) OR
      (c.assigned_advisor_id = ?)
    )`),s.push(t.id,t.id)):z(t)&&r===`mine`?(o.push(`c.assigned_advisor_id = ?`),s.push(t.id)):z(t)&&r===`pool`&&o.push(`(c.status IN ('new','open','paid') AND c.assigned_advisor_id IS NULL)`),i&&i!==`all`&&(i===`archive`?o.push(`c.status IN ('closed','archived')`):i===`active`?o.push(`c.status IN ('new','open','review','answered','paid')`):i===`unread`?(o.push(`EXISTS (SELECT 1 FROM messages m WHERE m.consultation_id = c.id
        AND m.sender_id != ? AND m.read_at IS NULL AND m.deleted_at IS NULL
        AND (m.visibility = 'client' OR ? = 1))`),s.push(t.id,+(t.role===`admin`))):(o.push(`c.status = ?`),s.push(i))),a&&(o.push(`(c.subject LIKE ? OR c.code LIKE ? OR c.body LIKE ?)`),s.push(`%${a}%`,`%${a}%`,`%${a}%`));let c=`${ft} ${o.length?`WHERE `+o.join(` AND `):``}
    ORDER BY COALESCE(c.last_message_at, c.updated_at) DESC LIMIT 200`,l=((await e.env.DB.prepare(c).bind(...s).all()).results||[]).map(e=>X(e,n));if(l.length){let n=l.map(e=>e.id),r=n.map(()=>`?`).join(`,`),i=await e.env.DB.prepare(`SELECT consultation_id, COUNT(*) AS n FROM messages
        WHERE consultation_id IN (${r}) AND sender_id != ? AND read_at IS NULL AND deleted_at IS NULL
        GROUP BY consultation_id`).bind(...n,t.id).all(),a=new Map((i.results||[]).map(e=>[Number(e.consultation_id),Number(e.n)]));for(let e of l)e.unread=a.get(e.id)||0}return e.json({ok:!0,consultations:l})}),Y.post(`/`,async e=>{await q(e.env.DB);let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await e.req.json().catch(()=>({})),r=B(n.subject,160),i=B(n.body,6e3),a=U(n.categoryId),o=[`normal`,`high`,`urgent`].includes(n.priority)?n.priority:`normal`;if(r.length<5)return k(e,`موضوع الاستشارة قصير جداً (5 أحرف على الأقل)`);if(i.length<20)return k(e,`اشرح حالتك بتفصيل أكبر (20 حرفاً على الأقل)`);let s=await e.env.DB.prepare(`SELECT * FROM categories WHERE id = ?`).bind(a).first();if(!s)return k(e,`اختر القسم القانوني المناسب`);let c=new Date().getFullYear(),l=await e.env.DB.prepare(`SELECT COUNT(*) AS c FROM consultations WHERE code LIKE ?`).bind(`CS-${c}-%`).first(),u=`CS-${c}-${String(Number(l?.c||0)+1).padStart(4,`0`)}`,d=U(s.fee,0),f=(await e.env.DB.prepare(`INSERT INTO consultations (code, client_id, category_id, subject, body, priority, fee, status, created_at, updated_at, last_message_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?)`).bind(u,t.id,a,r,i,o,d,T(),T(),T()).run()).meta.last_row_id;await e.env.DB.prepare(`INSERT INTO messages (consultation_id, sender_id, body, kind, visibility, created_at)
     VALUES (?, ?, ?, 'text', 'client', ?)`).bind(f,t.id,i,T()).run(),await A(e.env.DB,t.id,`تم استلام استشارتك`,`الاستشارة ${u} مسجلة. سيتم الرد عليها من طرف مستشار المكتب بعد مراجعة المدير.`,`#/c/${f}`,`consultation`),await j(e.env.DB,`استشارة جديدة`,`${u} — ${r}`,`#/c/${f}`,`consultation`),await M(e.env.DB,t.id,`consultation.create`,`consultation`,f,{code:u});let p=await e.env.DB.prepare(`${ft} WHERE c.id = ?`).bind(f).first();return e.json({ok:!0,consultation:X(p,await pt(e.env.DB))})}),Y.get(`/:id`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=U(e.req.param(`id`)),r=await e.env.DB.prepare(`${ft} WHERE c.id = ?`).bind(n).first();if(!r)return k(e,`الاستشارة غير موجودة`,404);if(!await mt(t,r))return k(e,`لا تملك صلاحية الوصول لهذه الاستشارة`,403);let i=await pt(e.env.DB),a=t.role===`client`?`AND m.visibility = 'client'`:``,o=await e.env.DB.prepare(`SELECT m.*, u.name AS sender_name, u.role AS sender_role
       FROM messages m JOIN users u ON u.id = m.sender_id
      WHERE m.consultation_id = ? ${a}
      ORDER BY m.id ASC`).bind(n).all(),s=await e.env.DB.prepare(`SELECT * FROM receipts WHERE consultation_id = ? ORDER BY id DESC`).bind(n).all().catch(()=>({results:[]})),c=await e.env.DB.prepare(`SELECT * FROM payments WHERE consultation_id = ? ORDER BY id DESC`).bind(n).all(),l=await e.env.DB.prepare(`SELECT id, name, role, speciality FROM users WHERE role IN ('advisor','expert','admin') AND active = 1 AND frozen = 0 ORDER BY role, name`).all();return e.json({ok:!0,consultation:X(r,i),messages:(o.results||[]).map(e=>({id:e.id,body:e.deleted_at?``:e.body,deleted:!!e.deleted_at,visibility:e.visibility,kind:e.kind,senderId:e.sender_id,senderName:e.sender_name,senderRole:e.sender_role,mine:e.sender_id===t.id,canEdit:!e.deleted_at&&(e.sender_id===t.id||L(t)),canDelete:!e.deleted_at&&(e.sender_id===t.id||L(t)),editedAt:e.edited_at,createdAt:e.created_at,deliveredAt:e.delivered_at,readAt:e.read_at,attachment:null})),payments:c.results||[],receipts:s.results||[],advisors:l.results||[],payment:{bank:i.payment_bank_name||``,account:i.payment_account||``,iban:i.payment_iban||``,holder:i.office_name||``,note:i.payment_note||``,currency:i.currency_symbol||`د.ج`}})}),Y.post(`/:id/messages`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=B(r.body,8e3);if(!i)return k(e,`الرسالة فارغة`);let a=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();if(!a)return k(e,`الاستشارة غير موجودة`,404);if(!await mt(t,a))return k(e,`لا تملك صلاحية`,403);if([`archived`,`cancelled`].includes(a.status)&&!L(t))return k(e,`هذا الملف مؤرشف — لا يمكن إضافة رسائل.`,409);let o=`client`;z(t)&&(o=`staff`),L(t)&&(o=r.visibility===`staff`?`staff`:`client`);let s=await e.env.DB.prepare(`INSERT INTO messages (consultation_id, sender_id, body, kind, visibility, created_at, delivered_at)
     VALUES (?, ?, ?, 'text', ?, ?, ?)`).bind(n,t.id,i,o,T(),T()).run();return await e.env.DB.prepare(`UPDATE consultations SET last_message_at = ?, updated_at = ? WHERE id = ?`).bind(T(),T(),n).run(),o===`staff`?await j(e.env.DB,`مسودة رد من مستشار`,`${a.code} — ${a.subject}`,`#/admin/consultations`,`consultation`):t.role===`client`?await j(e.env.DB,`رسالة جديدة من زبون`,`${a.code} — ${a.subject}`,`#/c/${n}`,`message`):await A(e.env.DB,a.client_id,`رسالة جديدة من المكتب`,`${a.code} — ${a.subject}`,`#/c/${n}`,`message`),await M(e.env.DB,t.id,`message.create`,`consultation`,n),e.json({ok:!0,id:s.meta.last_row_id,visibility:o})}),Y.put(`/:id/messages/:mid`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=U(e.req.param(`id`)),r=U(e.req.param(`mid`)),i=await e.req.json().catch(()=>({})),a=B(i.body,8e3);if(!a)return k(e,`الرسالة فارغة`);let o=await e.env.DB.prepare(`SELECT * FROM messages WHERE id = ? AND consultation_id = ?`).bind(r,n).first();if(!o)return k(e,`الرسالة غير موجودة`,404);if(o.deleted_at)return k(e,`الرسالة محذوفة`,409);if(o.sender_id!==t.id&&!L(t))return k(e,`لا تملك صلاحية تعديل هذه الرسالة`,403);await e.env.DB.prepare(`UPDATE messages SET body = ?, edited_at = ?, edited_by = ? WHERE id = ?`).bind(a,T(),t.id,r).run(),await M(e.env.DB,t.id,`message.edit`,`message`,r);let s=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();return s&&o.sender_id!==t.id?await A(e.env.DB,o.sender_id,`تم تعديل رسالة`,`عدّل ${t.name} رسالة في ${s.code}`,`#/c/${n}`,`message`):s&&L(t)&&await A(e.env.DB,s.client_id,`تم تعديل رسالة`,`عدّل المكتب رسالة في ${s.code}`,`#/c/${n}`,`message`),e.json({ok:!0})}),Y.delete(`/:id/messages/:mid`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=U(e.req.param(`id`)),r=U(e.req.param(`mid`)),i=await e.env.DB.prepare(`SELECT * FROM messages WHERE id = ? AND consultation_id = ?`).bind(r,n).first();if(!i)return k(e,`الرسالة غير موجودة`,404);if(i.sender_id!==t.id&&!L(t))return k(e,`لا تملك صلاحية حذف هذه الرسالة`,403);await e.env.DB.prepare(`UPDATE messages SET deleted_at = ?, deleted_by = ?, body = ? WHERE id = ?`).bind(T(),t.id,``,r).run(),await M(e.env.DB,t.id,`message.delete`,`message`,r);let a=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();return a&&L(t)&&await A(e.env.DB,a.client_id,`تم حذف رسالة`,`حذف المكتب رسالة في ${a.code}`,`#/c/${n}`,`message`),e.json({ok:!0})}),Y.post(`/:id/read`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=U(e.req.param(`id`));return await e.env.DB.prepare(`UPDATE messages SET read_at = ? WHERE consultation_id = ? AND sender_id != ? AND read_at IS NULL
      AND (visibility = 'client' OR ? = 'admin')`).bind(T(),n,t.id,t.role).run(),e.json({ok:!0})}),Y.post(`/:id/claim`,async e=>{let t=await D(e);if(!t||!R(t))return k(e,`هذه العملية لفريق المكتب`,403);let n=U(e.req.param(`id`)),r=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();return r?r.assigned_advisor_id&&r.assigned_advisor_id!==t.id&&!L(t)?k(e,`الاستشارة موكّلة لمستشار آخر`,409):(await e.env.DB.prepare(`UPDATE consultations SET assigned_advisor_id = ?,
       status = CASE WHEN status IN ('new') THEN 'open' ELSE status END, updated_at = ? WHERE id = ?`).bind(t.id,T(),n).run(),await A(e.env.DB,r.client_id,`بدأ مستشار بدراسة ملفك`,`${r.code} — ${r.subject}`,`#/c/${n}`,`consultation`),await M(e.env.DB,t.id,`consultation.claim`,`consultation`,n),e.json({ok:!0})):k(e,`الاستشارة غير موجودة`,404)}),Y.post(`/:id/answer`,async e=>{let t=await D(e);if(!t||!R(t))return k(e,`هذه العملية لفريق المكتب`,403);let n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=B(r.body,8e3);if(i.length<20)return k(e,`الجواب قصير جداً — اكتب رداً واضحاً (20 حرفاً على الأقل)`);let a=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();if(!a)return k(e,`الاستشارة غير موجودة`,404);if([`archived`,`cancelled`,`closed`].includes(a.status))return k(e,`الملف مغلق`,409);await e.env.DB.prepare(`INSERT INTO messages (consultation_id, sender_id, body, kind, visibility, created_at)
     VALUES (?, ?, ?, 'text', 'staff', ?)`).bind(n,t.id,i,T()).run(),await e.env.DB.prepare(`UPDATE consultations SET status = 'review', assigned_advisor_id = ?, answered_by = ?,
       updated_at = ?, last_message_at = ? WHERE id = ?`).bind(t.id,t.id,T(),T(),n).run();let o=await e.env.DB.prepare(`SELECT id FROM users WHERE role = 'admin' AND active = 1`).all();for(let n of o.results||[])await A(e.env.DB,n.id,`رد بانتظار مراجعتك`,`${a.code} — ${a.subject} (من ${t.name})`,`#/admin/consultations`,`review`);return await M(e.env.DB,t.id,`consultation.answer`,`consultation`,n),e.json({ok:!0})}),Y.post(`/:id/review`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=String(r.action||`approve`),a=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();if(!a)return k(e,`الاستشارة غير موجودة`,404);if(i===`reject`){let i=B(r.note,1e3);return await e.env.DB.prepare(`UPDATE consultations SET status = 'open', manager_note = ?, updated_at = ? WHERE id = ?`).bind(i||`أعيد للمراجعة من طرف المدير`,T(),n).run(),a.answered_by&&await A(e.env.DB,a.answered_by,`أُعيد إليك الرد للمراجعة`,`${a.code} — ${i}`,`#/c/${n}`,`review`),await M(e.env.DB,t.id,`consultation.reject`,`consultation`,n,{note:i}),e.json({ok:!0})}let o=B(r.body,8e3),s=r.fee==null?a.fee:U(r.fee,a.fee),c=r.paymentRequired===void 0||!!r.paymentRequired,l=await e.env.DB.prepare(`SELECT id FROM messages WHERE consultation_id = ? AND visibility = 'staff' ORDER BY id DESC LIMIT 1`).bind(n).first();l&&await e.env.DB.prepare(`UPDATE messages SET visibility = 'client' WHERE id = ?`).bind(l.id).run(),o&&(l?await e.env.DB.prepare(`UPDATE messages SET body = ?, edited_at = ?, edited_by = ? WHERE id = ?`).bind(o,T(),t.id,l.id).run():await e.env.DB.prepare(`INSERT INTO messages (consultation_id, sender_id, body, kind, visibility, created_at)
         VALUES (?, ?, ?, 'text', 'client', ?)`).bind(n,t.id,o,T()).run());let u=c?`answered`:`paid`,d=c?a.payment_status===`paid`?`paid`:`unpaid`:`waived`,f=d===`paid`?`paid`:u;return await e.env.DB.prepare(`UPDATE consultations SET status = ?, fee = ?, payment_required = ?, payment_status = ?,
       answered_at = COALESCE(answered_at, ?), sent_at = ?, updated_at = ? WHERE id = ?`).bind(f,s,+!!c,d,T(),T(),T(),n).run(),await A(e.env.DB,a.client_id,`تم الرد على استشارتك`,c?`${a.code} — الرد جاهز. يُرجى أداء الأتعاب لمتابعة الملف.`:`${a.code} — الرد جاهز في ملف الاستشارة.`,`#/c/${n}`,`success`),await M(e.env.DB,t.id,`consultation.approve`,`consultation`,n,{fee:s,paymentRequired:c}),e.json({ok:!0})}),Y.post(`/:id/payment-decision`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();if(!i)return k(e,`الاستشارة غير موجودة`,404);let a=!!r.paid,o=[`bank_transfer`,`cash`,`card`,`mobile`,`waived`].includes(r.method)?r.method:`cash`,s=r.amount==null?i.fee:U(r.amount,i.fee);return a?(await e.env.DB.prepare(`INSERT INTO payments (consultation_id, client_id, amount, method, reference, status, created_by, confirmed_by, created_at, confirmed_at)
       VALUES (?, ?, ?, ?, ?, 'confirmed', ?, ?, ?, ?)`).bind(n,i.client_id,s,o,B(r.reference,100)||null,t.id,t.id,T(),T()).run(),await e.env.DB.prepare(`UPDATE consultations SET payment_status = ?, fee = ?, status = 'paid', updated_at = ? WHERE id = ?`).bind(o===`waived`?`waived`:`paid`,s,T(),n).run(),await A(e.env.DB,i.client_id,`تم تأكيد الدفع`,`${i.code} — تم تأكيد الدفع. سيتواصل معك مستشار المكتب.`,`#/c/${n}`,`success`),await j(e.env.DB,`استشارة مدفوعة متاحة`,`${i.code} — ${i.subject}`,`#/c/${n}`,`consultation`)):(await e.env.DB.prepare(`UPDATE consultations SET payment_status = 'unpaid', status = 'answered', updated_at = ? WHERE id = ?`).bind(T(),n).run(),await A(e.env.DB,i.client_id,`بانتظار تأكيد الدفع`,`${i.code} — لم يتم تأكيد الدفع بعد.`,`#/c/${n}`,`warn`)),await M(e.env.DB,t.id,`consultation.payment_decision`,`consultation`,n,{paid:a,amount:s,method:o}),e.json({ok:!0})}),Y.post(`/:id/send-to-advisor`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=U(r.advisorId),a=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();if(!a)return k(e,`الاستشارة غير موجودة`,404);if(a.payment_required&&a.payment_status===`unpaid`)return k(e,`لم يتم تأكيد الدفع بعد — لا يمكن إرسال الملف للمستشار`,409);let o=await e.env.DB.prepare(`SELECT id, name FROM users WHERE id = ? AND role IN ('advisor','expert') AND active = 1 AND frozen = 0`).bind(i).first();return o?(await e.env.DB.prepare(`UPDATE consultations SET assigned_advisor_id = ?, status = 'assigned', updated_at = ? WHERE id = ?`).bind(i,T(),n).run(),await A(e.env.DB,i,`استشارة جديدة موكّلة إليك`,`${a.code} — ${a.subject}`,`#/c/${n}`,`consultation`),await A(e.env.DB,a.client_id,`تم تعيين مستشار لملفك`,`${o.name} يتابع الآن استشارتك ${a.code}.`,`#/c/${n}`,`consultation`),await M(e.env.DB,t.id,`consultation.assign`,`consultation`,n,{advisorId:i}),e.json({ok:!0})):k(e,`المستشار غير موجود أو غير مفعّل`,404)}),Y.post(`/:id/status`,async e=>{let t=await D(e);if(!t||!R(t))return k(e,`هذه العملية لفريق المكتب`,403);let n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=String(r.status||``);if(!Object.keys(W).includes(i))return k(e,`حالة غير صحيحة`);if(!L(t)&&[`archived`,`closed`,`cancelled`].includes(i))return k(e,`هذه الحالة يضبطها المدير فقط`,403);let a=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();if(!a)return k(e,`الاستشارة غير موجودة`,404);let o=[`closed`,`archived`,`cancelled`].includes(i)?T():a.closed_at,s=i===`answered`&&!a.answered_at?T():a.answered_at;return await e.env.DB.prepare(`UPDATE consultations SET status = ?, closed_at = ?, answered_at = ?, updated_at = ? WHERE id = ?`).bind(i,o,s,T(),n).run(),await A(e.env.DB,a.client_id,`تحديث حالة الاستشارة`,`${a.code}: ${W[i]}`,`#/c/${n}`,`consultation`),await M(e.env.DB,t.id,`consultation.status`,`consultation`,n,{status:i}),e.json({ok:!0})}),Y.post(`/:id/rate`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=Math.min(5,Math.max(1,U(r.rating,5))),a=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n).first();return a?a.client_id===t.id?(await e.env.DB.prepare(`UPDATE consultations SET rating = ?, feedback = ?, updated_at = ? WHERE id = ?`).bind(i,B(r.feedback,800)||null,T(),n).run(),e.json({ok:!0})):k(e,`فقط صاحب الاستشارة يمكنه التقييم`,403):k(e,`الاستشارة غير موجودة`,404)}),Y.delete(`/:id`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=U(e.req.param(`id`));return await e.env.DB.prepare(`DELETE FROM messages WHERE consultation_id = ?`).bind(n).run(),await e.env.DB.prepare(`DELETE FROM payments WHERE consultation_id = ?`).bind(n).run(),await e.env.DB.prepare(`DELETE FROM consultations WHERE id = ?`).bind(n).run(),await M(e.env.DB,t.id,`consultation.delete`,`consultation`,n),e.json({ok:!0})}),G();var Z=new C;Z.use(`*`,async(e,t)=>{await q(e.env.DB);let n=await D(e);if(!n)return k(e,`يجب تسجيل الدخول`,401);if(!L(n))return k(e,`هذه الصفحة مخصصة للمدير`,403);e.set(`admin`,n),await t()}),Z.get(`/stats`,async e=>{let t=e.env.DB,n=await(async(e,...n)=>await t.prepare(e).bind(...n).first()||{})(`SELECT
    (SELECT COUNT(*) FROM users) AS users,
    (SELECT COUNT(*) FROM users WHERE role = 'client') AS clients,
    (SELECT COUNT(*) FROM users WHERE role IN ('advisor','expert')) AS advisors,
    (SELECT COUNT(*) FROM users WHERE frozen = 1) AS frozen,
    (SELECT COUNT(*) FROM consultations) AS cons,
    (SELECT COUNT(*) FROM consultations WHERE status IN ('new','open')) AS open_cons,
    (SELECT COUNT(*) FROM consultations WHERE status = 'review') AS review_cons,
    (SELECT COUNT(*) FROM consultations WHERE status = 'answered') AS answered_cons,
    (SELECT COUNT(*) FROM consultations WHERE status = 'paid') AS paid_cons,
    (SELECT COUNT(*) FROM consultations WHERE status IN ('closed','archived')) AS closed_cons,
    (SELECT COALESCE(SUM(amount),0) FROM payments WHERE status = 'confirmed') AS revenue,
    (SELECT COUNT(*) FROM petitions) AS petitions,
    (SELECT COUNT(*) FROM laws) AS laws`),r=await t.prepare(`SELECT c.id, c.code, c.subject, c.status, c.created_at, u.name AS client_name
       FROM consultations c LEFT JOIN users u ON u.id = c.client_id
      ORDER BY c.id DESC LIMIT 8`).all(),i=await t.prepare(`SELECT cat.name, COUNT(c.id) AS n FROM categories cat
       LEFT JOIN consultations c ON c.category_id = cat.id
      GROUP BY cat.id ORDER BY n DESC`).all();return e.json({ok:!0,stats:{...n,revenue:Number(n.revenue||0),users:Number(n.users||0),clients:Number(n.clients||0),advisors:Number(n.advisors||0),frozen:Number(n.frozen||0),cons:Number(n.cons||0),openCons:Number(n.open_cons||0),reviewCons:Number(n.review_cons||0),answeredCons:Number(n.answered_cons||0),paidCons:Number(n.paid_cons||0),closedCons:Number(n.closed_cons||0),petitions:Number(n.petitions||0),laws:Number(n.laws||0)},recent:r.results||[],byCategory:i.results||[]})}),Z.get(`/users`,async e=>{let t=e.req.query(`role`)||``,n=B(e.req.query(`q`)||``,80),r=[],i=[];t&&t!==`all`&&(r.push(`u.role = ?`),i.push(t)),e.req.query(`frozen`)===`1`&&r.push(`u.frozen = 1`),n&&(r.push(`(u.name LIKE ? OR u.email LIKE ? OR u.google_email LIKE ? OR u.phone LIKE ?)`),i.push(`%${n}%`,`%${n}%`,`%${n}%`,`%${n}%`));let a=await e.env.DB.prepare(`SELECT u.*,
       (SELECT COUNT(*) FROM consultations c WHERE c.client_id = u.id) AS cons_count,
       (SELECT COUNT(*) FROM consultations c WHERE c.assigned_advisor_id = u.id) AS assigned_count
     FROM users u ${r.length?`WHERE `+r.join(` AND `):``}
     ORDER BY CASE u.role WHEN 'admin' THEN 0 WHEN 'advisor' THEN 1 WHEN 'expert' THEN 2 ELSE 3 END, u.id DESC`).bind(...i).all(),o=await e.env.DB.prepare(`SELECT * FROM app_meta WHERE key LIKE 'link_request:%'`).all(),s={};for(let e of o.results||[])try{s[e.key.split(`:`)[1]]=JSON.parse(e.value)}catch{}return e.json({ok:!0,users:(a.results||[]).map(e=>({id:e.id,name:e.name,email:e.email,googleEmail:e.google_email||``,phone:e.phone||``,city:e.city||``,role:e.role,roleLabel:F[e.role]?.label||e.role,speciality:e.speciality||``,active:!!e.active,frozen:!!e.frozen,freezeReason:e.freeze_reason||``,notes:e.notes||``,createdAt:e.created_at,lastLogin:e.last_login,consCount:Number(e.cons_count||0),assignedCount:Number(e.assigned_count||0),linkRequest:s[e.id]||null})),roles:Object.entries(F).map(([e,t])=>({value:e,label:t.label}))})}),Z.post(`/users`,async e=>{let t=e.get(`admin`),n=await e.req.json().catch(()=>({})),r=B(n.name,120),i=V(n.email),a=V(n.googleEmail||``),o=String(n.password||``),s=Object.keys(F).includes(n.role)?n.role:`client`,c=B(n.phone,30),l=B(n.city,60),u=B(n.speciality,120);if(r.length<3)return k(e,`الاسم مطلوب`);if(!H(i))return k(e,`البريد الإلكتروني غير صحيح`);if(o.length<6)return k(e,`كلمة المرور 6 أحرف على الأقل`);if(await e.env.DB.prepare(`SELECT id FROM users WHERE email = ? OR google_email = ?`).bind(i,i).first())return k(e,`هذا البريد مستعمل مسبقاً`,409);let d=await e.env.DB.prepare(`INSERT INTO users (name, email, google_email, phone, city, password_hash, role, speciality)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(r,i,a||null,c||null,l||null,await w(o),s,u||null).run();return await M(e.env.DB,t.id,`admin.user.create`,`user`,d.meta.last_row_id,{role:s}),e.json({ok:!0,id:d.meta.last_row_id})}),Z.put(`/users/:id`,async e=>{let t=e.get(`admin`),n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=await e.env.DB.prepare(`SELECT * FROM users WHERE id = ?`).bind(n).first();if(!i)return k(e,`المستخدم غير موجود`,404);let a=B(r.name??i.name,120),o=V(r.email??i.email),s=r.googleEmail===void 0?i.google_email:V(r.googleEmail),c=B(r.phone??i.phone??``,30),l=B(r.city??i.city??``,60),u=B(r.speciality??i.speciality??``,120),d=B(r.notes??i.notes??``,1e3),f=Object.keys(F).includes(r.role)?r.role:i.role;if(a.length<3)return k(e,`الاسم مطلوب`);if(!H(o))return k(e,`البريد الإلكتروني غير صحيح`);if(s&&!H(s))return k(e,`بريد Gmail غير صحيح`);if(await e.env.DB.prepare(`SELECT id FROM users WHERE (email = ? OR google_email = ?) AND id != ?`).bind(o,o,n).first())return k(e,`البريد مستعمل من حساب آخر`,409);if(i.role===`admin`&&f!==`admin`){let t=await e.env.DB.prepare(`SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND active = 1`).first();if(Number(t.c)<=1)return k(e,`لا يمكن تغيير نوع آخر مدير في النظام`,409)}if(await e.env.DB.prepare(`UPDATE users SET name = ?, email = ?, google_email = ?, phone = ?, city = ?,
       speciality = ?, notes = ?, role = ? WHERE id = ?`).bind(a,o,s||null,c||null,l||null,u||null,d||null,f,n).run(),r.password){let t=String(r.password);if(t.length<6)return k(e,`كلمة المرور 6 أحرف على الأقل`);await e.env.DB.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).bind(await w(t),n).run(),await e.env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(n).run()}return r.googleEmail!==void 0&&await e.env.DB.prepare(`DELETE FROM app_meta WHERE key = ?`).bind(`link_request:${n}`).run(),i.role!==f&&await A(e.env.DB,n,`تغيّر نوع حسابك`,`أصبح نوع حسابك: ${F[f]?.label||f}`,`#/`,`account`),await M(e.env.DB,t.id,`admin.user.update`,`user`,n,{role:f}),e.json({ok:!0})}),Z.post(`/users/:id/freeze`,async e=>{let t=e.get(`admin`),n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=await e.env.DB.prepare(`SELECT * FROM users WHERE id = ?`).bind(n).first();if(!i)return k(e,`المستخدم غير موجود`,404);if(i.id===t.id)return k(e,`لا يمكنك تجميد حسابك`,409);let a=r.frozen===void 0||!!r.frozen,o=B(r.reason,300)||null;return await e.env.DB.prepare(`UPDATE users SET frozen = ?, freeze_reason = ? WHERE id = ?`).bind(+!!a,a?o:null,n).run(),a&&await e.env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(n).run(),await A(e.env.DB,n,a?`تم تجميد حسابك`:`تم رفع التجميد عن حسابك`,a?`السبب: ${o||`غير محدد`}`:`يمكنك الدخول من جديد.`,`#/`,a?`warn`:`success`),await M(e.env.DB,t.id,a?`admin.user.freeze`:`admin.user.unfreeze`,`user`,n,{reason:o}),e.json({ok:!0})}),Z.delete(`/users/:id`,async e=>{let t=e.get(`admin`),n=U(e.req.param(`id`));if(n===t.id)return k(e,`لا يمكنك حذف حسابك`,409);let r=await e.env.DB.prepare(`SELECT * FROM users WHERE id = ?`).bind(n).first();if(!r)return k(e,`المستخدم غير موجود`,404);if(r.role===`admin`){let t=await e.env.DB.prepare(`SELECT COUNT(*) AS c FROM users WHERE role = 'admin'`).first();if(Number(t.c)<=1)return k(e,`لا يمكن حذف آخر مدير`,409)}let i=e.env.DB;return await i.prepare(`DELETE FROM messages WHERE sender_id = ?`).bind(n).run(),await i.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(n).run(),await i.prepare(`DELETE FROM notifications WHERE user_id = ?`).bind(n).run(),await i.prepare(`DELETE FROM payments WHERE client_id = ?`).bind(n).run(),await i.prepare(`DELETE FROM consultations WHERE client_id = ?`).bind(n).run(),await i.prepare(`DELETE FROM petitions WHERE client_id = ?`).bind(n).run(),await i.prepare(`DELETE FROM app_meta WHERE key = ?`).bind(`link_request:${n}`).run(),await i.prepare(`DELETE FROM users WHERE id = ?`).bind(n).run(),await M(i,t.id,`admin.user.delete`,`user`,n,{email:r.email}),e.json({ok:!0})}),Z.post(`/users/:id/link-approve`,async e=>{let t=e.get(`admin`),n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=V(r.gmail||``);return H(i)?await e.env.DB.prepare(`SELECT id FROM users WHERE google_email = ? AND id != ?`).bind(i,n).first()?k(e,`هذا البريد مرتبط بحساب آخر`,409):(await e.env.DB.prepare(`UPDATE users SET google_email = ? WHERE id = ?`).bind(i,n).run(),await e.env.DB.prepare(`DELETE FROM app_meta WHERE key = ?`).bind(`link_request:${n}`).run(),await A(e.env.DB,n,`تم ربط بريدك`,`يمكنك الدخول الآن بالبريد ${i}`,`#/`,`success`),await M(e.env.DB,t.id,`admin.user.link`,`user`,n,{gmail:i}),e.json({ok:!0})):k(e,`بريد غير صحيح`)}),Z.post(`/users/:id/link-dismiss`,async e=>{let t=e.get(`admin`),n=U(e.req.param(`id`));return await e.env.DB.prepare(`DELETE FROM app_meta WHERE key = ?`).bind(`link_request:${n}`).run(),await A(e.env.DB,n,`رُفض طلب ربط البريد`,`لم يوافق المدير على ربط بريد Gmail بحسابك. تواصل مع الإدارة.`,`#/`,`warn`),await M(e.env.DB,t.id,`admin.user.link_dismiss`,`user`,n),e.json({ok:!0})}),Z.get(`/settings`,async e=>e.json({ok:!0,settings:await N(e.env.DB)})),Z.put(`/settings`,async e=>{let t=e.get(`admin`),n=await e.req.json().catch(()=>({}));for(let t of[`office_name`,`office_short`,`office_tagline`,`office_phone`,`office_phone2`,`office_whatsapp`,`office_email`,`office_address`,`office_city`,`office_hours`,`office_legal`,`currency`,`currency_symbol`,`allow_registration`,`announcement`,`default_fee`,`payment_bank_name`,`payment_account`,`payment_iban`,`payment_note`]){if(n[t]===void 0)continue;let r=B(n[t],2e3);await e.env.DB.prepare(`INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`).bind(t,r,T()).run()}return await M(e.env.DB,t.id,`admin.settings.update`,`settings`,null),e.json({ok:!0,settings:await N(e.env.DB)})}),Z.put(`/categories/:id`,async e=>{let t=e.get(`admin`),n=U(e.req.param(`id`)),r=await e.req.json().catch(()=>({})),i=await e.env.DB.prepare(`SELECT * FROM categories WHERE id = ?`).bind(n).first();if(!i)return k(e,`القسم غير موجود`,404);let a=B(r.name??i.name,80),o=B(r.description??i.description??``,600),s=U(r.fee??i.fee,i.fee);return await e.env.DB.prepare(`UPDATE categories SET name = ?, description = ?, fee = ? WHERE id = ?`).bind(a,o||null,s,n).run(),await M(e.env.DB,t.id,`admin.category.update`,`category`,n,{fee:s}),e.json({ok:!0})}),Z.get(`/audit`,async e=>{let t=await e.env.DB.prepare(`SELECT a.*, u.name AS actor_name FROM audit_log a
       LEFT JOIN users u ON u.id = a.actor_id
      ORDER BY a.id DESC LIMIT 200`).all();return e.json({ok:!0,log:t.results||[]})}),Z.get(`/payments`,async e=>{let t=await e.env.DB.prepare(`SELECT p.*, c.code, c.subject, u.name AS client_name
       FROM payments p
       LEFT JOIN consultations c ON c.id = p.consultation_id
       LEFT JOIN users u ON u.id = p.client_id
      ORDER BY p.id DESC LIMIT 200`).all();return e.json({ok:!0,payments:t.results||[]})}),G();var Q=new C;Q.get(`/settings`,async e=>{await q(e.env.DB);let t=await N(e.env.DB),n=await e.env.DB.prepare(`SELECT * FROM categories ORDER BY sort, id`).all(),r=await e.env.DB.prepare(`SELECT id, name, role, speciality, city FROM users WHERE role IN ('advisor','expert') AND active = 1 AND frozen = 0 ORDER BY name`).all();return e.json({ok:!0,settings:t,categories:n.results||[],team:r.results||[]})}),Q.get(`/notifications`,async e=>{await q(e.env.DB);let t=await D(e);if(!t)return e.json({ok:!0,unread:0,notifications:[]});let n=await e.env.DB.prepare(`SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 60`).bind(t.id).all(),r=(n.results||[]).filter(e=>!e.read_at).length;return e.json({ok:!0,unread:r,notifications:(n.results||[]).map(e=>({id:e.id,title:e.title,body:e.body,link:e.link,kind:e.kind,read:!!e.read_at,createdAt:e.created_at}))})}),Q.post(`/notifications/read`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await e.req.json().catch(()=>({}));return n.id?await e.env.DB.prepare(`UPDATE notifications SET read_at = ? WHERE id = ? AND user_id = ?`).bind(T(),U(n.id),t.id).run():await e.env.DB.prepare(`UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL`).bind(T(),t.id).run(),e.json({ok:!0})}),Q.get(`/laws`,async e=>{await q(e.env.DB);let t=B(e.req.query(`q`)||``,80),n=B(e.req.query(`category`)||``,40),r=[],i=[];n&&n!==`all`&&(r.push(`category_slug = ?`),i.push(n)),t&&(r.push(`(title LIKE ? OR reference LIKE ? OR summary LIKE ? OR tags LIKE ?)`),i.push(`%${t}%`,`%${t}%`,`%${t}%`,`%${t}%`));let a=await e.env.DB.prepare(`SELECT id, category_slug, title, reference, summary, tags, verified, updated_at
       FROM laws ${r.length?`WHERE `+r.join(` AND `):``}
      ORDER BY sort, id LIMIT 200`).bind(...i).all(),o=await e.env.DB.prepare(`SELECT DISTINCT category_slug AS slug, COUNT(*) AS n FROM laws GROUP BY category_slug`).all();return e.json({ok:!0,laws:a.results||[],groups:o.results||[]})}),Q.get(`/laws/:id`,async e=>{let t=await e.env.DB.prepare(`SELECT * FROM laws WHERE id = ?`).bind(U(e.req.param(`id`))).first();return t?e.json({ok:!0,law:t}):k(e,`المادة غير موجودة`,404)}),Q.post(`/laws`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=await e.req.json().catch(()=>({})),r=B(n.title,300);if(r.length<5)return k(e,`العنوان قصير جداً`);let i=await e.env.DB.prepare(`SELECT COALESCE(MAX(sort),0) AS s FROM laws`).first(),a=await e.env.DB.prepare(`INSERT INTO laws (category_slug, title, reference, summary, body, tags, verified, sort, updated_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(B(n.categorySlug,40)||`civil`,r,B(n.reference,200)||null,B(n.summary,1200)||null,B(n.body,2e4)||null,B(n.tags,300)||null,n.verified===!1?0:1,U(i?.s,0)+1,t.id,T(),T()).run();return await M(e.env.DB,t.id,`law.create`,`law`,a.meta.last_row_id),e.json({ok:!0,id:a.meta.last_row_id})}),Q.put(`/laws/:id`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=U(e.req.param(`id`)),r=await e.env.DB.prepare(`SELECT * FROM laws WHERE id = ?`).bind(n).first();if(!r)return k(e,`المادة غير موجودة`,404);let i=await e.req.json().catch(()=>({}));return await e.env.DB.prepare(`UPDATE laws SET category_slug = ?, title = ?, reference = ?, summary = ?, body = ?,
       tags = ?, verified = ?, updated_by = ?, updated_at = ? WHERE id = ?`).bind(B(i.categorySlug??r.category_slug,40),B(i.title??r.title,300),B(i.reference??r.reference??``,200)||null,B(i.summary??r.summary??``,1200)||null,B(i.body??r.body??``,2e4)||null,B(i.tags??r.tags??``,300)||null,i.verified===void 0?r.verified:+!!i.verified,t.id,T(),n).run(),await M(e.env.DB,t.id,`law.update`,`law`,n),e.json({ok:!0})}),Q.delete(`/laws/:id`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=U(e.req.param(`id`));return await e.env.DB.prepare(`DELETE FROM laws WHERE id = ?`).bind(n).run(),await M(e.env.DB,t.id,`law.delete`,`law`,n),e.json({ok:!0})}),Q.get(`/petition-templates`,async e=>{await q(e.env.DB);let u=await D(e),t=await e.env.DB.prepare(u&&L(u)?`SELECT slug, title, description, body FROM petition_templates WHERE active = 1 ORDER BY sort, title`:`SELECT slug, title, description FROM petition_templates WHERE active = 1 ORDER BY sort, title`).all();return e.json({ok:!0,templates:t.results||[]})}),Q.get(`/petitions`,async e=>{await q(e.env.DB);let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await e.env.DB.prepare(t.role===`client`?`SELECT id, code, title, status, created_at, updated_at FROM petitions WHERE client_id = ? ORDER BY id DESC`:`SELECT p.*, u.name AS client_name FROM petitions p LEFT JOIN users u ON u.id = p.client_id ORDER BY p.id DESC`).bind(...t.role===`client`?[t.id]:[]).all();return e.json({ok:!0,petitions:n.results||[]})}),Q.post(`/petitions`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await e.req.json().catch(()=>({})),r=B(n.title,200),i=B(n.body,3e4);if(r.length<4)return k(e,`عنوان العريضة قصير جداً`);if(i.length<20)return k(e,`موجز القضية قصير جداً`);let a;if(n.id){let a=await e.env.DB.prepare(`SELECT * FROM petitions WHERE id = ?`).bind(U(n.id)).first();return a?a.client_id!==t.id&&!L(t)?k(e,`لا تملك صلاحية`,403):(await e.env.DB.prepare(`UPDATE petitions SET title = ?, body = ?, template_slug = ?, status = ?, updated_at = ? WHERE id = ?`).bind(r,i,B(n.templateSlug,60)||a.template_slug,B(n.status,20)||a.status,T(),U(n.id)).run(),e.json({ok:!0,id:U(n.id),code:a.code})):k(e,`العريضة غير موجودة`,404)}let o=await e.env.DB.prepare(`SELECT COUNT(*) AS c FROM petitions`).first();a=`PT-${new Date().getFullYear()}-${String(Number(o?.c||0)+1).padStart(4,`0`)}`;let s=await e.env.DB.prepare(`INSERT INTO petitions (code, client_id, consultation_id, template_slug, title, body, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'draft', ?, ?)`).bind(a,t.id,n.consultationId?U(n.consultationId):null,B(n.templateSlug,60)||null,r,i,T(),T()).run();return await M(e.env.DB,t.id,`petition.create`,`petition`,s.meta.last_row_id,{code:a}),e.json({ok:!0,id:s.meta.last_row_id,code:a})}),Q.delete(`/petitions/:id`,async e=>{let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=U(e.req.param(`id`)),r=await e.env.DB.prepare(`SELECT * FROM petitions WHERE id = ?`).bind(n).first();return r?r.client_id!==t.id&&!L(t)?k(e,`لا تملك صلاحية`,403):(await e.env.DB.prepare(`DELETE FROM petitions WHERE id = ?`).bind(n).run(),await M(e.env.DB,t.id,`petition.delete`,`petition`,n),e.json({ok:!0})):k(e,`العريضة غير موجودة`,404)});function ht(e,t){return`RC-${e}-${String(t).padStart(5,`0`)}`}function gt(){return[...crypto.getRandomValues(new Uint8Array(10))].map(e=>`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`[e%32]).join(``)}Q.get(`/receipts`,async e=>{await q(e.env.DB);let t=await D(e);if(!t)return k(e,`يجب تسجيل الدخول`,401);let n=await e.env.DB.prepare(t.role===`client`?`SELECT r.*, c.code AS cons_code, c.subject FROM receipts r
           LEFT JOIN consultations c ON c.id = r.consultation_id
          WHERE r.client_id = ? ORDER BY r.id DESC`:`SELECT r.*, c.code AS cons_code, c.subject, u.name AS client_name FROM receipts r
           LEFT JOIN consultations c ON c.id = r.consultation_id
           LEFT JOIN users u ON u.id = r.client_id
          ORDER BY r.id DESC LIMIT 300`).bind(...t.role===`client`?[t.id]:[]).all();return e.json({ok:!0,receipts:n.results||[]})}),Q.get(`/receipts/:key`,async e=>{let t=String(e.req.param(`key`)||``),n=e.req.query(`mode`)===`cons`?await e.env.DB.prepare(`SELECT * FROM receipts WHERE consultation_id = ? ORDER BY id DESC LIMIT 1`).bind(U(t)).first():await e.env.DB.prepare(`SELECT * FROM receipts WHERE serial = ? OR verify_code = ?`).bind(t,t.toUpperCase()).first();if(!n)return k(e,`الوصل غير موجود`,404);let r=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(n.consultation_id).first(),i=await e.env.DB.prepare(`SELECT name, email FROM users WHERE id = ?`).bind(n.client_id).first(),a=await N(e.env.DB);return e.json({ok:!0,receipt:{...n,consultationCode:r?.code||``,subject:r?.subject||``,clientName:i?.name||``,office:{name:a.office_name,phone:a.office_phone,address:a.office_address,city:a.office_city,email:a.office_email,legal:a.office_legal},currency:a.currency_symbol||`د.ج`}})}),Q.post(`/receipts/issue`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=await e.req.json().catch(()=>({})),r=U(n.consultationId),i=await e.env.DB.prepare(`SELECT * FROM consultations WHERE id = ?`).bind(r).first();if(!i)return k(e,`الاستشارة غير موجودة`,404);let a=await e.env.DB.prepare(`SELECT * FROM receipts WHERE consultation_id = ?`).bind(r).first();if(a)return e.json({ok:!0,receipt:a,existed:!0});let o=new Date().getFullYear(),s=await e.env.DB.prepare(`SELECT COUNT(*) AS c FROM receipts WHERE serial LIKE ?`).bind(`RC-${o}-%`).first(),c=ht(o,Number(s?.c||0)+1),l=gt(),u=n.amount==null?i.fee:U(n.amount,i.fee),d=await crypto.subtle.digest(`SHA-256`,new TextEncoder().encode(`${c}|${l}|${u}|${r}`)),f=[...new Uint8Array(d)].map(e=>e.toString(16).padStart(2,`0`)).join(``),p=await e.env.DB.prepare(`INSERT INTO receipts (serial, verify_code, consultation_id, client_id, amount, status, payload_hash, signature, issued_by, issued_at, note)
     VALUES (?, ?, ?, ?, ?, 'issued', ?, ?, ?, ?, ?)`).bind(c,l,r,i.client_id,u,f,f,t.id,T(),B(n.note,300)||null).run();return await e.env.DB.prepare(`UPDATE consultations SET payment_status = 'paid' WHERE id = ?`).bind(r).run(),await A(e.env.DB,i.client_id,`صدر وصل الحقوق`,`${c} — ${new Intl.NumberFormat(`fr-DZ`).format(u)} (${i.code})`,`#/receipt/${c}`,`success`),await M(e.env.DB,t.id,`receipt.issue`,`receipt`,p.meta.last_row_id,{ser:c}),e.json({ok:!0,receipt:{id:p.meta.last_row_id,serial:c,verify_code:l,amount:u}})}),Q.post(`/receipts/:id/revoke`,async e=>{let t=await D(e);if(!t||!L(t))return k(e,`هذه العملية للمدير`,403);let n=U(e.req.param(`id`));return await e.env.DB.prepare(`UPDATE receipts SET status = 'revoked', revoked_at = ? WHERE id = ?`).bind(T(),n).run(),await M(e.env.DB,t.id,`receipt.revoke`,`receipt`,n),e.json({ok:!0})}),Q.get(`/verify/:code`,async e=>{await q(e.env.DB);let t=B(e.req.param(`code`),40).toUpperCase(),n=await e.env.DB.prepare(`SELECT * FROM receipts WHERE UPPER(verify_code) = ? OR UPPER(serial) = ?`).bind(t,t).first();if(!n)return e.json({ok:!0,found:!1});let r=await e.env.DB.prepare(`SELECT code, subject FROM consultations WHERE id = ?`).bind(n.consultation_id).first(),i=await N(e.env.DB);return e.json({ok:!0,found:!0,valid:n.status===`issued`,receipt:{serial:n.serial,amount:n.amount,status:n.status,issuedAt:n.issued_at,consultationCode:r?.code||``,subject:r?.subject||``,office:i.office_name,currency:i.currency_symbol||`د.ج`}})}),Q.get(`/directory`,async e=>{await q(e.env.DB);let t=await e.env.DB.prepare(`SELECT u.id, u.name, u.role, u.speciality, u.city, p.last_seen
       FROM users u LEFT JOIN presence p ON p.user_id = u.id
      WHERE u.role IN ('advisor','expert') AND u.active = 1 AND u.frozen = 0
      ORDER BY u.name`).all();return e.json({ok:!0,team:(t.results||[]).map(e=>({id:e.id,name:e.name,role:e.role,speciality:e.speciality||``,city:e.city||``,online:e.last_seen?Date.now()-new Date(String(e.last_seen).replace(` `,`T`)+`Z`).getTime()<12e4:!1}))})}),Q.post(`/presence`,async e=>{let t=await D(e);return t&&await e.env.DB.prepare(`INSERT INTO presence (user_id, last_seen) VALUES (?, ?)
     ON CONFLICT(user_id) DO UPDATE SET last_seen = excluded.last_seen`).bind(t.id,T()).run(),e.json({ok:!0})});var _t=`/* ==========================================================
   Service Worker — العمل دون اتصال + تخزين مؤقت
   ========================================================== */

const VERSION = 'v3.0.0'
const SHELL_CACHE = \`shell-\${VERSION}\`
const DATA_CACHE = \`data-\${VERSION}\`
const MEDIA_CACHE = \`media-\${VERSION}\`

const SHELL_ASSETS = [
  '/',
  '/static/css/app.css',
  '/static/js/app.js',
  '/static/js/core.js',
  '/static/js/ui.js',
  '/static/js/pages/auth.js',
  '/static/js/pages/citizen.js',
  '/static/js/pages/chat.js',
  '/static/js/pages/content.js',
  '/static/js/pages/admin.js',
  '/static/manifest.webmanifest',
  '/static/icons/icon-192.png',
  '/static/icons/icon-512.png',
  '/static/offline.html',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(req, DATA_CACHE, 8000))
    return
  }
  if (url.pathname.startsWith('/static/')) {
    event.respondWith(cacheFirst(req, SHELL_CACHE))
    return
  }
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => {})
          return res
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/')) || caches.match('/static/offline.html'))
    )
  }
})

async function cacheFirst(req, cacheName) {
  const cached = await caches.match(req)
  if (cached) return cached
  try {
    const res = await fetch(req)
    if (res && res.status === 200) {
      const copy = res.clone()
      caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {})
    }
    return res
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'دون اتصال' }), {
      status: 503, headers: { 'content-type': 'application/json' },
    })
  }
}

async function networkFirst(req, cacheName, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(req, { signal: controller.signal })
    clearTimeout(timer)
    if (res && res.status === 200) {
      const copy = res.clone()
      caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {})
    }
    return res
  } catch {
    clearTimeout(timer)
    const cached = await caches.match(req)
    if (cached) return cached
    return new Response(JSON.stringify({ ok: false, error: 'لا يوجد اتصال ولا نسخة مخزنة', offline: true }), {
      status: 503, headers: { 'content-type': 'application/json' },
    })
  }
}

/* ------------------------------ الإشعارات ------------------------------ */

self.addEventListener('push', (event) => {
  let data = { title: 'استشارة الجزائر', body: 'لديك تحديث جديد' }
  try { data = { ...data, ...event.data.json() } } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/static/icons/icon-192.png',
      badge: '/static/icons/icon-96.png',
      dir: 'rtl',
      lang: 'ar',
      vibrate: [90, 40, 90],
      data: { url: data.url || '/#/' },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/#/'
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) { client.navigate(url); return client.focus() }
      }
      return clients.openWindow(url)
    })
  )
})
`;G();var $=new C;$.use(`*`,Xe()),$.get(`/healthz`,e=>e.json({ok:!0,service:`istishara-dz`,time:new Date().toISOString()})),$.use(`/api/*`,Ue({origin:e=>e||`*`,credentials:!0,maxAge:3600})),$.use(`/api/*`,async(e,t)=>{if(!e.env?.DB)return e.json({ok:!1,error:`قاعدة البيانات (D1) غير مربوطة بهذا النشر.`,hint:`أضف ربط D1 بالاسم DB إلى المشروع ثم أعد النشر.`,code:`D1_BINDING_MISSING`},503);await q(e.env.DB),await t()}),$.route(`/api/auth`,J),$.route(`/api/consultations`,Y),$.route(`/api/admin`,Z),$.route(`/api`,Q),$.all(`/api/*`,e=>k(e,`المسار غير موجود`,404));var vt=`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=5">
  <title>استشارة اونلاين — المكتب القانوني</title>
  <meta name="description" content="استشارات قانونية جزائرية: قانون الإجراءات الجزائية، حماية المستهلك، قمع الغش، المدني، العقاري، الأسرة.">
  <meta name="theme-color" content="#0d4f45">
  <link rel="manifest" href="/static/manifest.webmanifest">
  <link rel="apple-touch-icon" href="/static/icons/icon-192.png">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="استشارة">
  <meta name="mobile-web-app-capable" content="yes">
  <link rel="icon" href="/static/icons/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.5.2/css/all.min.css" rel="stylesheet">
  <link href="/static/css/app.css" rel="stylesheet">
</head>
<body>
  <div id="splash">
    <div class="splash-inner">
      <div class="splash-seal"><i class="fa-solid fa-scale-balanced"></i></div>
      <h1>استشارة اونلاين</h1>
      <p>مكتب الاستشارات القانونية</p>
    </div>
  </div>
  <div id="app-root"></div>
  <div id="toast-wrap" class="toast-wrap" aria-live="polite"></div>
  <div id="modal-root"></div>
  <noscript><div style="padding:40px;text-align:center;font-family:sans-serif">يتطلب هذا التطبيق تشغيل JavaScript.</div></noscript>
  <script src="/static/js/app.js" type="module"><\/script>
</body>
</html>`;for(let e of[`/`,`/index.html`,`/login`,`/register`,`/app`,`/admin`,`/admin/*`])$.get(e,e=>e.html(vt,200,{"cache-control":`no-cache`}));$.get(`/manifest.webmanifest`,e=>e.redirect(`/static/manifest.webmanifest`,302)),$.get(`/sw.js`,e=>new Response(_t,{status:200,headers:{"content-type":`application/javascript; charset=utf-8`,"service-worker-allowed":`/`,"cache-control":`no-cache`}})),$.notFound(e=>e.req.path.startsWith(`/api`)?k(e,`المسار غير موجود`,404):e.html(vt,200)),$.onError((e,t)=>(console.error(`[api]`,e),t.req.path.startsWith(`/api/`)?k(t,`حدث خطأ في الخادم: `+e.message,500):t.html(`<html lang="ar" dir="rtl"><body style="font-family:system-ui;padding:40px;text-align:center"><h2>حدث خطأ غير متوقع</h2><p style="color:#666">يرجى إعادة المحاولة.</p></body></html>`,500)));var yt=new C,bt=Object.assign({"/src/index.tsx":$}),xt=!1;for(let[,e]of Object.entries(bt))e&&(yt.all(`*`,t=>{let n;try{n=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,n)}),yt.notFound(t=>{let n;try{n=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,n)}),xt=!0);if(!xt)throw Error(`Can't import modules from ['/src/index.ts','/src/index.tsx','/app/server.ts']`);export{yt as default};