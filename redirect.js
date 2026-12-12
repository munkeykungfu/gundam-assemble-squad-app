// GA SQUADS has moved. Send the visitor to the same page at the new address.
(function(){
  var OLD="/gundam-assemble-squad-app", NEW="https://munkeykungfu.github.io/ga-squads";
  var p=location.pathname.indexOf(OLD)===0?location.pathname.slice(OLD.length):"/";
  var to=NEW+(p||"/")+location.search+location.hash;
  var a=document.getElementById("go");if(a)a.href=to;
  function go(){location.replace(to)}
  // Drop the old app's offline copy first, so the old address can't keep opening a stale app.
  if("serviceWorker" in navigator){
    navigator.serviceWorker.getRegistrations().then(function(rs){
      return Promise.all(rs.filter(function(r){return r.scope.indexOf(OLD+"/")>-1}).map(function(r){return r.unregister()}))
    }).catch(function(){}).then(go);
    setTimeout(go,1500);
  } else go();
})();
