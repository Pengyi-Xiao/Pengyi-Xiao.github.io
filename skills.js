// The labels stay in the document. Draw the tree through their actual positions,
// so wrapping a label or adding a list item never needs new coordinates.
(() => {
  const tree = document.querySelector('#skills .skill-tree');
  const drawing = tree.querySelector('.skill-links');
  const links = new Map();
  const svgNS = 'http://www.w3.org/2000/svg';
  const center = el => {
    const r = el.getBoundingClientRect();
    return r.top + r.height / 2;
  };
  function renderTree() {
    const frame = tree.getBoundingClientRect();
    if (!frame.width) return;
    const mid = frame.width / 2;
    const joint = el => {
      const rect = el.getBoundingClientRect();
      const x = el.matches('.skill-joint') ? rect.left + rect.width / 2 :
        getComputedStyle(el).textAlign === 'right' ? rect.right : rect.left;
      return [x - frame.left, center(el) - frame.top];
    };
    const path = (d, type='branch') => {
      const line = document.createElementNS(svgNS, 'path');
      line.setAttribute('d', d);
      line.setAttribute('class', type);
      drawing.appendChild(line);
      return line;
    };
    function fork([x,y], [u,v]) {
      const bend = y + .53*(v-y);
      return path(`M${x},${y} C${x},${bend} ${u},${bend} ${u},${v}`);
    }
    function arm([x,y],[u,v]) {
      return path(`M${x},${y} C${x},${v} ${x + .55*(u-x)},${v} ${u},${v}`);
    }
    function leaves(group, parent) {
      const [x,y] = joint(group.firstElementChild);
      for (const leaf of group.querySelectorAll('li')) {
        const [u,v] = joint(leaf);
        const turn = Math.min(Math.abs(u-x), (v-y)*.75);
        const edge = path(`M${x},${y} V${v-turn} Q${x},${v} ${u},${v}`, 'twig');
        links.set(leaf, [...parent, edge, leaf]);
      }
    }
    clearHighlight();
    drawing.replaceChildren();
    links.clear();
    const root = joint(tree.querySelector('.skill-root .skill-joint'));
    for (const leaf of tree.querySelectorAll('.skill-core li')) {
      const [x,y] = joint(leaf);
      links.set(leaf,[path(`M${root} L${x},${y}`),leaf]);
    }
    const domains = [...tree.querySelectorAll('.skill-side')];
    const supports = tree.querySelectorAll('.skill-foundations .skill-set');
    const layout = getComputedStyle(tree);
    const stack = layout.getPropertyValue('--stacked').trim() === '1';
    const inset = parseFloat(layout.getPropertyValue('--stem'));
    const supportY = root[1]+22;
    const upper = path(`M${root} V${supportY}`,'trunk');
    for (const group of supports) {
      const title = group.querySelector('h3');
      const [x,y] = joint(title);
      const sign = x < mid ? 1 : -1;
      const edge = stack ? arm([mid,supportY],[x,y]) : path(
        `M${mid},${supportY} C${mid-sign*60},${supportY+15} ${x+sign*25},${supportY+14} ${x+sign*25},${supportY-24} S${x+sign*30},${y} ${x},${y}`);
      const route = [upper,edge,title];
      links.set(title,route);
      leaves(group,route);
    }
    const branchY = joint(domains[0].querySelector('.skill-joint'))[1] - (stack?36:65);
    const lower = path(`M${mid},${supportY} V${branchY}`,'trunk');
    for (let i=0; i<domains.length; ++i) {
      const side = domains[i];
      const heading = side.querySelector('h3');
      const anchor = joint(heading.querySelector('.skill-joint'));
      const split = stack && i===domains.length-1;
      const connection = stack ? arm([mid,branchY],anchor) : fork([mid,branchY],anchor);
      const branch = [upper,lower,connection,heading];
      links.set(heading,[...branch]);
      const groups = side.querySelector('.skill-groups').children;
      const [x,y] = anchor;
      const [firstX,firstY] = joint(groups[0].querySelector('h4'));
      const stemX = firstX + (stack && i===0 ? inset : -inset);
      const stemY = firstY - 21;
      // Branch from the same stem so hovering a leaf lights only its own group.
      if (!split) {
        const bend = stack ? fork(anchor,[stemX,stemY]) :
          path(`M${x},${y} C${x+(stemX-x)*.55},${y} ${stemX},${y} ${stemX},${y+46} V${stemY}`);
        branch.push(bend);
      }
      for (const group of groups) {
        const title = group.querySelector('h4');
        const [u,v] = joint(title);
        const edge = split
          ? path(`M${x},${y} C${x+(u-x)*.55},${y} ${u},${y} ${u},${y+46} V${v}`)
          : path(`M${stemX},${stemY} V${v-inset} Q${stemX},${v} ${u},${v}`);
        const route = [...branch,edge,title];
        links.set(title,route);
        leaves(group,route);
      }
    }
    for (const y of [supportY,branchY]) {
      const dot = document.createElementNS(svgNS,'circle');
      dot.setAttribute('cx', mid);
      dot.setAttribute('cy', y);
      dot.setAttribute('r', 3.75);
      drawing.appendChild(dot);
    }
  }

  let active = [];
  function clearHighlight() {
    active.forEach(x=>x.classList.remove('lit'));
    active = [];
  }
  tree.addEventListener('pointerover', e=>{
    clearHighlight();
    active = links.get(e.target.closest('li,h3,h4')) || [];
    active.forEach(x=>x.classList.add('lit'));
  });
  tree.addEventListener('pointerleave',clearHighlight);
  const resize = new ResizeObserver(renderTree);
  resize.observe(tree);
  tree.querySelectorAll('ul').forEach(list=>resize.observe(list));
  document.fonts.ready.then(renderTree);
  renderTree();
})();
