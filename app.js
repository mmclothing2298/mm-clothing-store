(function(){
  "use strict";
  var CFG=window.MM_CONFIG||{}, PRODUCTS=window.MM_PRODUCTS||[];
  var KEY="mm_clothing_bag_v1";
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var byId={}; PRODUCTS.forEach(function(p){byId[p.id]=p});
  var cart=load();
  var currentProduct=null, lastFocus=null;

  function load(){try{var v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v.filter(function(l){return byId[l.id]&&l.qty>0}):[]}catch(e){return[]}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function money(n){return (CFG.currency||"Rs.")+" "+Number(n).toLocaleString("en-PK")}
  function priceText(p){return p.price==null?"Price on request":money(p.price)}
  function waLink(text){var n=String(CFG.whatsappNumber||"").replace(/\D/g,"");return n?"https://wa.me/"+n+"?text="+encodeURIComponent(text):""}

  /* ---------- grid ---------- */
  function renderGrid(filter){
    var grid=$("#productGrid"); if(!grid)return;
    var list=PRODUCTS.filter(function(p){return !filter||filter==="all"||p.tags.indexOf(filter)>-1});
    if(!list.length){grid.innerHTML='<p>No designs in this group yet.</p>';return}
    grid.innerHTML=list.map(function(p){
      var imgs=p.images.slice(0,2).map(function(src,i){return '<img src="'+esc(src)+'" alt="'+(i===0?esc(p.title+", styled look"):"")+'" loading="'+(i===0?"lazy":"lazy")+'" width="500" height="700">'}).join("");
      return '<button class="card" type="button" data-open-product="'+esc(p.id)+'" aria-label="View '+esc(p.title)+'">'+
        '<div class="card-media">'+imgs+'</div>'+
        '<div class="card-body"><h3 class="card-title">'+esc(p.title)+'</h3>'+
        '<p class="card-meta">'+esc(p.tags.join(" and ").replace("and P","and p"))+'</p>'+
        '<p class="card-price">'+esc(priceText(p))+'</p></div></button>';
    }).join("");
  }
  $$("[data-filter]").forEach(function(b){b.addEventListener("click",function(){
    $$("[data-filter]").forEach(function(x){x.classList.remove("is-active");x.setAttribute("aria-pressed","false")});
    b.classList.add("is-active");b.setAttribute("aria-pressed","true");renderGrid(b.getAttribute("data-filter"));
  })});
  $$("[data-price-for]").forEach(function(el){var p=byId[el.getAttribute("data-price-for")];if(p)el.textContent=priceText(p)});

  /* ---------- product dialog ---------- */
  var dlg=$("#productDialog");
  function openProduct(id,trigger){
    var p=byId[id]; if(!p||!dlg)return;
    currentProduct=p; lastFocus=trigger||document.activeElement;
    $("#pdCode").textContent=p.code+" · "+p.tags.join(" and ");
    $("#pdTitle").textContent=p.title;
    $("#pdPrice").textContent=priceText(p);
    $("#pdDesc").innerHTML=p.desc.map(function(t){return "<p>"+esc(t)+"</p>"}).join("");
    $("#pdDetails").innerHTML=p.details.map(function(d){return "<div><dt>"+esc(d[0])+"</dt><dd>"+esc(d[1])+"</dd></div>"}).join("");
    var thumbs=$("#pdThumbs");
    thumbs.innerHTML=p.images.map(function(src,i){return '<button type="button" data-i="'+i+'" aria-label="Photo '+(i+1)+' of '+p.images.length+'"><img src="'+esc(src)+'" alt="" loading="lazy"></button>'}).join("");
    setMain(0);
    var ask=$("#pdAsk"), link=waLink("Hello MM Clothing, I would like to ask about "+p.title+" ("+p.code+").");
    if(link){ask.href=link;ask.target="_blank";ask.rel="noopener";ask.removeAttribute("aria-disabled")}
    else{ask.href="#contact";ask.removeAttribute("target");ask.setAttribute("aria-disabled","true")}
    $("#pdAdd").textContent="Add to bag";
    if(typeof dlg.showModal==="function")dlg.showModal(); else dlg.setAttribute("open","");
  }
  function setMain(i){
    var p=currentProduct; if(!p)return;
    var img=$("#pdMain"); img.src=p.images[i]; img.alt=p.title+(i===0?", styled look":", fabric detail "+i);
    $$("#pdThumbs button").forEach(function(b,k){b.classList.toggle("is-active",k===i)});
  }
  function closeProduct(){if(dlg&&dlg.open){dlg.close&&dlg.close();dlg.removeAttribute("open")}if(lastFocus&&lastFocus.focus)lastFocus.focus()}
  if(dlg){
    $("#pdClose").addEventListener("click",closeProduct);
    dlg.addEventListener("click",function(e){if(e.target===dlg)closeProduct()});
    $("#pdThumbs").addEventListener("click",function(e){var b=e.target.closest("button[data-i]");if(b)setMain(+b.getAttribute("data-i"))});
    $("#pdAdd").addEventListener("click",function(){if(currentProduct){addToCart(currentProduct.id);this.textContent="Added to bag"}});
    $("#pdAsk").addEventListener("click",function(e){if(this.getAttribute("aria-disabled")==="true"){e.preventDefault();closeProduct();location.hash="contact"}});
  }
  document.addEventListener("click",function(e){var t=e.target.closest("[data-open-product]");if(t){e.preventDefault();openProduct(t.getAttribute("data-open-product"),t)}});

  /* ---------- cart ---------- */
  function addToCart(id){var l=cart.filter(function(x){return x.id===id})[0];if(l)l.qty=Math.min(l.qty+1,10);else cart.push({id:id,qty:1});save();renderCart()}
  function subtotal(){return cart.reduce(function(s,l){var p=byId[l.id];return s+(p.price||0)*l.qty},0)}
  function renderCart(){
    var count=cart.reduce(function(s,l){return s+l.qty},0);
    $("#cartCount").textContent=count;
    var box=$("#cartItems");
    if(!cart.length){box.innerHTML='<p class="cart-empty">Your bag is empty. Choose a design from the collection to start an enquiry.</p>'}
    else box.innerHTML=cart.map(function(l){var p=byId[l.id];return '<div class="cart-line"><img src="'+esc(p.images[0])+'" alt="">'+
      '<div><h3>'+esc(p.title)+'</h3><p class="small-note">'+esc(p.code)+' · '+esc(priceText(p))+'</p>'+
      '<div class="row"><span class="qty"><button type="button" data-q="-1" data-id="'+esc(p.id)+'" aria-label="Fewer">&minus;</button><span aria-live="polite">'+l.qty+'</span><button type="button" data-q="1" data-id="'+esc(p.id)+'" aria-label="More">+</button></span>'+
      '<button type="button" class="link-btn" data-remove="'+esc(p.id)+'">Remove</button></div></div></div>'}).join("");
    $("#cartTotal").textContent=money(subtotal());
  }
  $("#cartItems").addEventListener("click",function(e){
    var q=e.target.closest("[data-q]"),r=e.target.closest("[data-remove]");
    if(q){var l=cart.filter(function(x){return x.id===q.getAttribute("data-id")})[0];if(l){l.qty+=+q.getAttribute("data-q");if(l.qty<1)cart=cart.filter(function(x){return x!==l});if(l.qty>10)l.qty=10;save();renderCart()}}
    if(r){cart=cart.filter(function(x){return x.id!==r.getAttribute("data-remove")});save();renderCart()}
  });
  var overlay=$("#cartOverlay");
  function openCart(){lastFocus=document.activeElement;overlay.hidden=false;document.body.style.overflow="hidden";$("#closeCart").focus()}
  function closeCart(){overlay.hidden=true;document.body.style.overflow="";if(lastFocus&&lastFocus.focus)lastFocus.focus()}
  $("#openCart").addEventListener("click",openCart);
  $("#closeCart").addEventListener("click",closeCart);
  $("#closeCartBackdrop").addEventListener("click",closeCart);
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!overlay.hidden)closeCart()});

  $("#checkoutForm").addEventListener("submit",function(e){
    e.preventDefault();
    var note=$("#checkoutNotice");
    if(!cart.length){note.textContent="Your bag is empty. Add a design first.";return}
    var f=new FormData(this);
    var lines=cart.map(function(l){var p=byId[l.id];return "- "+p.title+" ("+p.code+") x"+l.qty+(p.price!=null?" – "+money(p.price*l.qty):"")});
    var msg="Hello MM Clothing, I would like to enquire about this order:\n\n"+lines.join("\n")+"\n\nSubtotal: "+money(subtotal())+"\n\nName: "+f.get("name")+"\nWhatsApp: "+f.get("phone")+"\nAddress: "+f.get("address");
    var link=waLink(msg);
    if(!link){note.textContent="Ordering is not open yet. Our WhatsApp number is still being added.";return}
    window.open(link,"_blank","noopener");
    note.textContent="WhatsApp should have opened with your enquiry. Send the message to complete it.";
  });

  /* ---------- nav, contact, footer ---------- */
  var toggle=$("#menuToggle"),nav=$("#mainNav");
  toggle.addEventListener("click",function(){var o=nav.classList.toggle("is-open");toggle.setAttribute("aria-expanded",o)});
  nav.addEventListener("click",function(e){if(e.target.tagName==="A"){nav.classList.remove("is-open");toggle.setAttribute("aria-expanded","false")}});
  var cw=$("#contactWhatsapp"),cs=$("#contactStatus"),wl=waLink("Hello MM Clothing, I have a question.");
  if(wl){cw.href=wl;cw.target="_blank";cw.rel="noopener";cs.textContent="We usually reply during the day. Please include the design code (for example MM-003).";}
  else{cw.setAttribute("aria-disabled","true");cw.addEventListener("click",function(e){e.preventDefault()})}
  var social=[];if(CFG.instagramUrl)social.push('<a href="'+esc(CFG.instagramUrl)+'" target="_blank" rel="noopener">Instagram</a>');
  if(CFG.facebookUrl)social.push('<a href="'+esc(CFG.facebookUrl)+'" target="_blank" rel="noopener">Facebook</a>');
  if(CFG.email)social.push('<a href="mailto:'+esc(CFG.email)+'">'+esc(CFG.email)+'</a>');
  $("#socialLinks").innerHTML=social.join("");
  var fs=$("#footerSocial");if(fs)fs.innerHTML=social.filter(function(s){return s.indexOf("mailto:")<0}).join("");
  $("#year").textContent=new Date().getFullYear();

  renderGrid("all");renderCart();
})();
