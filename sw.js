// The app moved to https://munkeykungfu.github.io/ga-squads/.
// An installed copy of the old app checks this file for updates. This version replaces the old
// offline app: it removes the old address's cached files, unregisters itself and sends any open
// window to the same page at the new address. Caches for the new address are left alone.
var OLD="/gundam-assemble-squad-app/", NEW="https://munkeykungfu.github.io/ga-squads/";
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(
  caches.keys().then(function(names){return Promise.all(names.map(function(n){
    return caches.open(n).then(function(c){return c.keys().then(function(ks){return Promise.all(ks.filter(function(k){
      return new URL(k.url).pathname.indexOf(OLD)===0}).map(function(k){return c.delete(k)}))})})}))})
  .catch(function(){})
  .then(function(){return self.registration.unregister()})
  .then(function(){return self.clients.matchAll({type:"window"})})
  .then(function(cs){return Promise.all(cs.map(function(c){
    var u=new URL(c.url),p=u.pathname.indexOf(OLD)===0?u.pathname.slice(OLD.length):"";
    return c.navigate(NEW+p+u.search+u.hash).catch(function(){})}))})
)});
