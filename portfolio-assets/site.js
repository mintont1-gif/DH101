"use strict";
document.querySelectorAll("[data-embed]").forEach(button => {
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = button.dataset.embed;
    frame.title = button.dataset.title;
    frame.loading = "lazy";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    button.replaceWith(frame);
  });
});
const play = document.getElementById("play-gif");
if (play) {
  play.addEventListener("click", () => {
    const start = play.getAttribute("aria-pressed") === "false";
    document.getElementById("study-image").src = "../portfolio-assets/" + (start ? "study-loop.gif" : "study.jpg");
    play.setAttribute("aria-pressed", String(start));
    play.textContent = start ? "Stop animation" : "Play animation";
  });
}
const layer = document.getElementById("map-layer");
if (layer) layer.addEventListener("change", () => {
  document.querySelectorAll("#pin-list li").forEach(pin => {
    pin.hidden = layer.value !== "All layers" && pin.dataset.layer !== layer.value;
  });
});
const verse = document.getElementById("term");
if (verse) {
  const poem = JSON.parse(document.getElementById("poem-data").textContent);
  const stanzas = poem.trim().split(/\n\s*\n/);
  const result = document.getElementById("verse-result");
  function findLines() {
    const term = verse.value;
    const matches = [];
    let count = 0;
    stanzas.forEach((stanza, index) => stanza.split("\n").forEach(line => {
      const found = line.toLowerCase().match(new RegExp("\\b" + term + "\\b", "g"));
      if (!found) return;
      count += found.length;
      matches.push("Stanza " + (index + 1) + " · " + line.trim());
    }));
    const tally = document.createElement("p");
    tally.className = "gout";
    tally.textContent = count + (count === 1 ? " occurrence" : " occurrences");
    const list = document.createElement("ul");
    matches.forEach(line => {const li = document.createElement("li"); li.textContent = line; list.append(li);});
    result.replaceChildren(tally, list);
    if (!count) list.replaceWith(document.createTextNode("This term appeared in the ebook’s publishing material, outside the poem."));
  }
  verse.addEventListener("change", findLines); findLines();
}
const nodeSelect = document.getElementById("node");
if (nodeSelect) {
  const edges = JSON.parse(document.getElementById("network-data").textContent);
  const output = document.getElementById("neighbors");
  const svgNS = "http://www.w3.org/2000/svg";
  function svgElement(tag, attrs) {
    const el = document.createElementNS(svgNS, tag);
    Object.entries(attrs).forEach(([k,v]) => el.setAttribute(k, String(v)));
    return el;
  }
  function showNetwork() {
    const chosen = nodeSelect.value;
    const active = edges.filter(edge => edge.From === chosen || edge.To === chosen);
    const neighbors = [...new Set(active.map(e => e.From === chosen ? e.To : e.From))];
    const list = document.createElement("ul");
    active.forEach(edge => {
      const li = document.createElement("li"); li.textContent = edge.From + " / " + edge.To + " · " + edge.Type; list.append(li);
    });
    const diagram = svgElement("svg", {viewBox:"0 0 680 370",width:"100%",role:"img","aria-label":"The selected node and its immediate neighbors, listed below."});
    function label(name,x,y,center=false) {
      const len = Math.max(90, name.length * 8.4 + 18);
      diagram.append(svgElement("rect",{x:x-len/2,y:y-14,width:len,height:28,rx:5,fill:center?"#23392e":"#e7eddf",stroke:"#768e79"}));
      const t=svgElement("text",{x,y:y+5,"text-anchor":"middle","font-size":"14","font-family":"Arial, sans-serif",fill:center?"white":"#203328"}); t.textContent=name; diagram.append(t);
    }
    const points=neighbors.map((name,i)=>{
      const half=Math.ceil(neighbors.length/2),right=i<half,slot=right?i:i-half,num=right?half:neighbors.length-half;
      return {name,x:right?543:137,y:num>1?29+slot*312/(num-1):185};
    });
    points.forEach(p=>diagram.append(svgElement("line",{x1:340,y1:185,x2:p.x,y2:p.y,stroke:"#899382","stroke-width":"1.7"})));
    points.forEach(p=>label(p.name,p.x,p.y)); label(chosen,340,185,true);
    const tally=document.createElement("p");tally.className="caption";tally.textContent=active.length+" relationships with "+neighbors.length+" distinct neighbors.";
    output.replaceChildren(diagram,tally,list);
  }
  nodeSelect.addEventListener("change",showNetwork);showNetwork();
}
