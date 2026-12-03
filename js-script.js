    // ═══════════════════════════════════════
    //  CURSOR
    // ═══════════════════════════════════════
    const cur = document.getElementById('cursor');
    const curDot = document.getElementById('cursor-dot');
    let mx = 0, my = 0, cx = 0, cy = 0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      curDot.style.left = mx + 'px'; curDot.style.top = my + 'px';
    });
    (function animCur() {
      cx += (mx - cx) * .15; cy += (my - cy) * .15;
      cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
      requestAnimationFrame(animCur);
    })();

    document.querySelectorAll('button,.tb-dot,.file-item,.dir-item,.cf-btn,.ac-item').forEach(el => {
      el.addEventListener('mouseenter', () => cur.classList.add('expand'));
      el.addEventListener('mouseleave', () => cur.classList.remove('expand'));
    });

    // Click burst
    document.addEventListener('click', e => {
      for (let i = 0; i < 8; i++) {
        const b = document.createElement('div');
        b.className = 'burst';
        const angle = (i / 8) * Math.PI * 2;
        const dist = 40 + Math.random() * 30;
        b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
        b.style.setProperty('--bx', Math.cos(angle) * dist + 'px');
        b.style.setProperty('--by', Math.sin(angle) * dist + 'px');
        b.style.opacity = Math.random() * .8 + .2;
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 600);
      }
    });

    // ═══════════════════════════════════════
    //  THREE.JS BACKGROUND
    // ═══════════════════════════════════════
    const canvas = document.getElementById('bg-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    renderer.setClearColor(0x020806, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 1000);
    camera.position.set(0, 0, 50);

    // Particles
    const pCount = 2500;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i++) pPos[i] = (Math.random() - .5) * 200;
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x00ff88, size: .35, transparent: true, opacity: .6, sizeAttenuation: true
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Icosahedron wireframe (center gem)
    const icoGeo = new THREE.IcosahedronGeometry(14, 1);
    const icoEdges = new THREE.EdgesGeometry(icoGeo);
    const icoMat = new THREE.LineBasicMaterial({ color: 0x00ff88, transparent: true, opacity: .25 });
    const icoMesh = new THREE.LineSegments(icoEdges, icoMat);
    scene.add(icoMesh);

    // Outer wireframe ring
    const icoGeo2 = new THREE.IcosahedronGeometry(22, 1);
    const icoEdges2 = new THREE.EdgesGeometry(icoGeo2);
    const icoMat2 = new THREE.LineBasicMaterial({ color: 0x00ccff, transparent: true, opacity: .08 });
    const icoMesh2 = new THREE.LineSegments(icoEdges2, icoMat2);
    scene.add(icoMesh2);

    // Grid plane (bottom)
    const gridHelper = new THREE.GridHelper(200, 40, 0x002a10, 0x001a08);
    gridHelper.position.y = -30;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = .5;
    scene.add(gridHelper);

    // Horizontal scan plane (animated)
    const scanGeo = new THREE.PlaneGeometry(300, 2);
    const scanMat = new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: .03, side: THREE.DoubleSide });
    const scanMesh = new THREE.Mesh(scanGeo, scanMat);
    scanMesh.rotation.x = Math.PI / 2;
    scene.add(scanMesh);

    // Mouse parallax for 3D scene
    let targetCamX = 0, targetCamY = 0;
    document.addEventListener('mousemove', e => {
      targetCamX = (e.clientX / innerWidth - .5) * 6;
      targetCamY = -(e.clientY / innerHeight - .5) * 4;
    });

    window.addEventListener('resize', () => {
      renderer.setSize(innerWidth, innerHeight);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    });

    let bootDone = false;
    function animBG() {
      requestAnimationFrame(animBG);
      const t = Date.now() * .001;

      icoMesh.rotation.x = t * .18;
      icoMesh.rotation.y = t * .25;
      icoMesh2.rotation.x = -t * .1;
      icoMesh2.rotation.y = t * .15;
      icoMesh2.rotation.z = t * .08;
      particles.rotation.y = t * .02;
      particles.rotation.x = t * .01;

      // Scan plane sweep
      scanMesh.position.y = ((t * .3) % 1) * 80 - 30;

      // Camera parallax
      camera.position.x += (targetCamX - camera.position.x) * .03;
      camera.position.y += (targetCamY - camera.position.y) * .03;
      camera.lookAt(scene.position);

      // After boot: fade down ico opacity
      if (bootDone) {
        icoMat.opacity = Math.max(0, icoMat.opacity - .0008);
        icoMat2.opacity = Math.max(0, icoMat2.opacity - .0003);
        icoMesh.position.z += .02;
      }

      renderer.render(scene, camera);
    }
    animBG();

    // ═══════════════════════════════════════
    //  FILE SYSTEM
    // ═══════════════════════════════════════
    const FS = {
      home: {
        type: 'dir', children: {
          'about.txt': {
            type: 'file', content: `
╔══════════════════════════════════════════════════╗
║            ABOUT - SANJEEV KHATRI                ║
╚══════════════════════════════════════════════════╝

  Name       : Sanjeev Khatri
  Role       : BSc.IT Student & Developer
  Location   : Kathmandu, Nepal  🇳🇵
  Status     : Open to internships & collabs

  ──────────────────────────────────────────────────

  I'm a passionate IT student with deep interest in
  cybersecurity, web development, and building things
  that actually matter.

  I enjoy exploring how systems work under the hood,
  participating in CTF challenges, and shipping
  projects that push my limits.

  When I'm not coding - I'm reading tech blogs,
  helping peers debug, or thinking about the next
  build.

  ──────────────────────────────────────────────────
  Fun Fact: I built this terminal because a regular
            portfolio felt too… ordinary.
`},
          'skills': {
            type: 'dir', children: {
              'technical.txt': {
                type: 'file', content: `
╔══════════════════════════════════════════════════╗
║              TECHNICAL SKILLS                    ║
╚══════════════════════════════════════════════════╝

  LANGUAGES
  ──────────────────────────────────────────────────
  Python      ████████████░░░░  75%   ★★★★☆
  JavaScript  ███████████░░░░░  70%   ★★★★☆
  HTML / CSS  █████████████░░░  80%   ★★★★☆
  C / C++     ██░░░░░░░░░░░░░░  20%   ★★★☆☆
  Java        ████░░░░░░░░░░░░  35%   ★★★☆☆

  TOOLS & FRAMEWORKS
  ──────────────────────────────────────────────────
  ▸ java        ▸ Frontend    ▸ Python
  ▸ Git/GitHub  ▸ Linux/Bash  ▸ VS Code
  ▸ R Programmming

  CYBERSECURITY
  ──────────────────────────────────────────────────
  ▸ Network Security Fundamentals
  ▸ Kali Linux · Wireshark · Nmap
  ▸ Ethical Hacking concepts
`},
              'soft-skills.txt': {
                type: 'file', content: `
╔══════════════════════════════════════════════════╗
║                SOFT SKILLS                       ║
╚══════════════════════════════════════════════════╝

  ✓  Problem Solving & Critical Thinking
  ✓  Team Collaboration & Communication
  ✓  Quick Learner - adapts fast to new tech
  ✓  Time Management & Self-discipline
  ✓  Attention to Detail
  ✓  Technical Writing & Documentation
  ✓  Peer mentoring & knowledge sharing
`}
            }
          },
          'projects': {
            type: 'dir', children: {
              'terminal-portfolio.txt': {
                type: 'file', content: `
  PROJECT: Terminal Portfolio Website
  ──────────────────────────────────────────────────
  Status   : ✅ Live
  Tech     : HTML · CSS · Vanilla JS · Three.js
  Type     : Personal / Frontend

  A 3D interactive terminal-style portfolio.
  Visitors explore content using real shell commands.
  Features custom JS file system, tab autocomplete,
  arrow history, Three.js background, CSS 3D tilt,
  mouse parallax, and hidden easter eggs.
`},
              'task-manager.txt': {
                type: 'file', content: `
  PROJECT: Task Manager Web App
  ──────────────────────────────────────────────────
  Status   : ✅ Completed
  Tech     : In Development
  Type     : Full-Stack / Academic

  Full-stack task management app built for a uni
  project. JWT auth, CRUD operations, REST API with
  Express.js, Sequelize ORM, responsive React UI.
`},
              'weather-app.txt': {
                type: 'file', content: `
  PROJECT: Weather Dashboard
  ──────────────────────────────────────────────────
  Status   : ✅ Completed
  Tech     : HTML · CSS · JS · OpenWeather API
  Type     : Frontend / API Integration

  Real-time weather dashboard. Geolocation, 5-day
  forecast, UV index, temperature unit toggle,
  local storage for recent searches.
`},
              'network-scanner.txt': {
                type: 'file', content: `
  PROJECT: Network Scanner (Python)
  ──────────────────────────────────────────────────
  Status   : In Progress
  Tech     : Python · Scapy · Socket
  Type     : Cybersecurity / CLI Tool

  Lightweight subnet scanner: ARP host discovery,
  TCP SYN port scanning, service banner grabbing,
  CSV output. For educational purposes only.
`}
            }
          },
          'education': {
            type: 'dir', children: {
              'degree.txt': {
                type: 'file', content: `
╔══════════════════════════════════════════════════╗
║                  EDUCATION                       ║
╚══════════════════════════════════════════════════╝

      BSc. Information Technology
      ─────────────────────────────────────────────
      Status      : Currently Enrolled
      Location    : Kathmandu, Nepal
      Focus Areas : Programming · Networking
                    Databases · Cybersecurity
                    Software Engineering

      Core Subjects
      ─────────────────────────────────────────────
      ▸ Data Structures & Algorithms
      ▸ Computer Networks
      ▸ Database Management Systems
      ▸ Object-Oriented Programming
      ▸ Web Technologies
      ▸ Operating Systems
      ▸ Information Security

      Highlights
      ─────────────────────────────────────────────
      ▸ Strong academic performance
      ▸ Active in department tech events
      ▸ Peer mentor for juniors
`},
              'certificates.txt': {
                type: 'file', content: `
╔══════════════════════════════════════════════════╗
║               CERTIFICATES                       ║
╚══════════════════════════════════════════════════╝

  ▸ In Planing Phase
`}
            }
          },
          'contact.txt': {
            type: 'file', content: `
╔══════════════════════════════════════════════════╗
║                  CONTACT                         ║
╚══════════════════════════════════════════════════╝

  Email     : kcsanjeev2998@gmail.com
  GitHub    : https://github.com/Azroril
  LinkedIn  : https://www.linkedin.com/in/sanjeev-khatri-3997013a6/
  Location  : Kathmandu, Nepal  🇳🇵

  ──────────────────────────────────────────────────
  Open to: internships · freelance · collabs
  Response: usually within 24 hours

  ➜  run contact-form  to send a direct message
`},
          '.hidden': {
            type: 'dir', children: {
              'secret.txt': {
                type: 'file', content: `
      YOU FOUND THE EASTER EGG!
  ──────────────────────────────────────────────────

  Most visitors never look here. That curiosity
  is exactly what separates great devs from the rest.

  "The best error message is the one that never
   shows up." - Thomas Fuchs

  Email me with subject: "I found the egg "
  kcsanjeev2998@gmail.com

  You're exactly the kind of person I'd want
  to build something with.
`}
            }
          }
        }
      }
    };

    // ═══════════════════════════════════════
    //  TERMINAL STATE
    // ═══════════════════════════════════════
    let curPath = ['home'];
    let history = [];
    let histIdx = -1;
    let acSel = -1;

    function getNode(path) {
      let n = FS;
      for (const s of path) {
        if (!n[s]) return null;
        n = n[s].type === 'dir' ? n[s].children : n[s];
      }
      return n;
    }
    function promptStr() {
      const p = curPath.length === 1 ? '~' : '~/' + curPath.slice(1).join('/');
      return `sk@portfolio:${p}$ `;
    }

    // ═══════════════════════════════════════
    //  OUTPUT
    // ═══════════════════════════════════════
    const out = document.getElementById('output');

    function print(text, cls = '', delay = 0) {
      return new Promise(r => setTimeout(() => {
        const d = document.createElement('div');
        d.className = 'ol ' + cls;
        d.textContent = text;
        out.appendChild(d);
        out.scrollTop = out.scrollHeight;
        r();
      }, delay));
    }
    function printH(html, cls = '', delay = 0) {
      return new Promise(r => setTimeout(() => {
        const d = document.createElement('div');
        d.className = 'ol ' + cls;
        d.innerHTML = html;
        out.appendChild(d);
        out.scrollTop = out.scrollHeight;
        r();
      }, delay));
    }
    async function printLines(lines, cls = '', step = 18) {
      for (let i = 0; i < lines.length; i++) await print(lines[i], cls, i * step);
    }

    // ═══════════════════════════════════════
    //  COMMANDS
    // ═══════════════════════════════════════
    const CMDS = {
      help: async () => {
        await print('');
        const rows = [
          ['ls [-a]', 'List directory contents'],
          ['cd <dir>', 'Change directory'],
          ['cat <file>', 'Read a file'],
          ['pwd', 'Print working directory'],
          ['whoami', 'Who am I?'],
          ['find <name>', 'Search for file'],
          ['history', 'Show command history'],
          ['neofetch', 'System information'],
          ['nano', 'Edit a file'],
          ['run <app>', 'Run an application'],
          ['clear', 'Clear screen'],
          ['exit', 'Close terminal'],
        ];
        for (const [cmd, desc] of rows) {
          await printH(
            `<span style="color:var(--a);min-width:140px;display:inline-block">${cmd}</span>` +
            `<span style="color:var(--dim)">→ </span>` +
            `<span style="color:var(--text)">${desc}</span>`
          );
        }
        await print('');
        await print('  [Tab] autocomplete  ·  [↑↓] history  ·  ls -a for secrets', 'dim');
        await print('');
      },

      ls: async (args) => {
        const showHidden = args.some(a => a.includes('a'));
        const node = getNode(curPath);
        if (!node) return print('ls: cannot read directory', 'err');
        await print('');
        let html = '';
        for (const [name, item] of Object.entries(node)) {
          if (!showHidden && name.startsWith('.')) continue;
          if (item.type === 'dir') {
            html += `<span class="dir-item" onclick="qCD('${name}')">${name}/</span>  `;
          } else {
            html += `<span class="file-item" onclick="qCat('${name}')">${name}</span>  `;
          }
        }
        await printH(html || '  (empty)');
        await print('');
      },

      cd: async (args) => {
        const t = args[0];
        if (!t || t === '~') { curPath = ['home']; updatePrompt(); return; }
        if (t === '..') {
          if (curPath.length > 1) curPath.pop();
          updatePrompt(); return;
        }
        const node = getNode(curPath);
        if (node && node[t] && node[t].type === 'dir') {
          curPath.push(t); updatePrompt();
        } else {
          print(`cd: ${t}: No such directory`, 'err');
        }
      },

      cat: async (args) => {
        const name = args[0];
        if (!name) return print('Usage: cat <filename>', 'err');
        const node = getNode(curPath);
        const file = node && node[name];
        if (!file) return print(`cat: ${name}: No such file`, 'err');
        if (file.type === 'dir') return print(`cat: ${name}: Is a directory`, 'err');
        const lines = file.content.split('\n');
        for (let i = 0; i < lines.length; i++) await print(lines[i], 'white', i * 7);
        await print('');
      },

      pwd: async () => {
        await print('/' + curPath.join('/'), 'cyan');
      },

      whoami: async () => {
        await print('');
        await print('  Sanjeev Khatri', 'hdr');
        await print('  BSc.IT  ·  Developer  ·  Security Enthusiast', 'amber');
        await print('  Kathmandu, Nepal', 'dim');
        await print('');
      },

      clear: () => { out.innerHTML = ''; },

      history: async () => {
        await print('');
        if (!history.length) { await print('  (no history)', 'dim'); return; }
        for (let i = 0; i < history.length; i++) await print(`  ${String(i + 1).padStart(3, '0')}  ${history[i]}`, 'dim', i * 12);
        await print('');
      },

      find: async (args) => {
        const q = args[0];
        if (!q) return print('Usage: find <name>', 'err');
        await print('');
        const res = [];
        function search(node, path) {
          for (const [name, item] of Object.entries(node)) {
            const fp = path + '/' + name;
            if (name.includes(q)) res.push({ fp, type: item.type });
            if (item.type === 'dir') search(item.children, fp);
          }
        }
        search(FS.home.children, '/home');
        if (!res.length) { await print(`  No results for "${q}"`, 'dim'); }
        else for (const r of res) await print(`  ${r.type === 'dir' ? '📁' : '📄'}  ${r.fp}`, r.type === 'dir' ? 'amber' : 'cyan');
        await print('');
      },

      neofetch: async () => {
        await print('');
        const rows = [
          [`         .:::.         `, `  sk@portfolio`],
          [`       .::::::::.      `, `  ─────────────────────────`],
          [`      ::::::::::::     `, `  OS:      PortfolioOS 1.0`],
          [`     .::::::::::::::   `, `  Kernel:  SK-5.4.2-cyber`],
          [`     ::::::::::::::::  `, `  Shell:   terminal.js`],
          [`     '::::::::::::'    `, `  Uptime:  always learning`],
          [`       ':::::::'       `, `  CPU:     100% passion`],
          [`          '::'         `, `  Memory:  Curiosity`],
          [`                       `, `  City:    Kathmandu 🇳🇵`],
        ];
        for (let i = 0; i < rows.length; i++) {
          const [art, info] = rows[i];
          await printH(
            `<span style="color:var(--g);opacity:.7">${art}</span>` +
            `<span style="color:var(--text)">${info}</span>`, '', i * 30
          );
        }
        await print('');
        await print('  ████ ████ ████ ████ ████ ████ ████ ████', '', 280);
        await print('');
      },

      nano: async (args) => {
        const name = args[0];
        if (!name) return print('Usage: nano <filename>', 'err');

        const node = getNode(curPath);
        const file = node && node[name];

        const nanoEl = document.getElementById('nano-editor');
        const area = document.getElementById('nano-area');
        document.getElementById('nano-filename').textContent = name;

        // Pre-fill with existing content or empty
        area.value = file ? file.content : '';

        // Hide output + input, show editor
        document.getElementById('output').style.display = 'none';
        document.getElementById('input-row').style.display = 'none';
        nanoEl.style.display = 'flex';
        area.focus();

        // Handle Ctrl+X to exit, Ctrl+S to save
        area.onkeydown = (e) => {
          if (e.ctrlKey && e.key === 'x') {
            e.preventDefault();
            closeNano();
          }
          if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            saveNano(name, area.value, node);
          }
        };
      },

      run: async (args) => {
        const app = args[0];
        if (!app) return print('Usage: run contact-form', 'err');
        if (app === 'contact-form') {
          await print('');
          showCF();
        } else if (app === 'matrix') {
          pMat.opacity = .25;
          setTimeout(() => { pMat.opacity = .06; }, 8000);
          await print('  Matrix mode activated for 8s… ', 'success');
        } else {
          await print(`run: ${app}: not found. Try: run contact-form`, 'err');
        }
      },

      exit: async () => {
        await print('  Closing session… 👋', 'dim');
        setTimeout(() => {
          const tw = document.getElementById('terminal-wrapper');
          tw.style.transition = 'opacity 1s ease';
          tw.style.opacity = '0';
          setTimeout(() => {
            tw.style.display = 'none';
            bootDone = false;
            icoMat.opacity = .25; icoMat2.opacity = .08;
            startBoot();
          }, 1000);
        }, 600);
      },
    };

    // ═══════════════════════════════════════
    //  CONTACT FORM
    // ═══════════════════════════════════════
    function showCF() {
      const wrap = document.createElement('div');
      wrap.className = 'cf-wrap';
      wrap.innerHTML = `
    <div><label>YOUR NAME</label>
    <input id="cf-n" placeholder="Sanjeev Khatri"></div>
    <div><label>EMAIL</label>
    <input id="cf-e" type="email" placeholder="you@example.com"></div>
    <div><label>MESSAGE</label>
    <textarea id="cf-m" rows="3" placeholder="Type your message…"></textarea></div>
    <button class="cf-btn" onclick="sendCF()">SEND MESSAGE →</button>
    <span id="cf-s" style="margin-left:12px;font-size:11px;color:var(--dim)"></span>
  `;
      out.appendChild(wrap);
      out.scrollTop = out.scrollHeight;
      document.getElementById('cf-n').focus();
    }

    function closeNano() {
      document.getElementById('nano-editor').style.display = 'none';
      document.getElementById('output').style.display = 'block';
      document.getElementById('input-row').style.display = 'flex';
      document.getElementById('cmd-input').focus();
    }

    function saveNano(name, content, node) {
      // Write into the live FS object
      node[name] = { type: 'file', content };
      print(`  "${name}" saved.`, 'success');
    }

    window.sendCF = async () => {
      const n = document.getElementById('cf-n').value.trim();
      const e = document.getElementById('cf-e').value.trim();
      const m = document.getElementById('cf-m').value.trim();
      const s = document.getElementById('cf-s');
      if (!n || !e || !m) { s.textContent = '⚠ All fields required.'; s.style.color = 'var(--a)'; return; }
      s.textContent = 'Sending…'; s.style.color = 'var(--dim)';
      await new Promise(r => setTimeout(r, 1200));
      s.textContent = '✅ Sent! I\'ll reply soon.'; s.style.color = 'var(--g)';
      setTimeout(() => print('  Message delivered 📨', 'success'), 400);
    };

    window.qCD = (n) => CMDS.cd([n]);
    window.qCat = (n) => CMDS.cat([n]);

    // ═══════════════════════════════════════
    //  COMMAND PARSING
    // ═══════════════════════════════════════
    async function exec(raw) {
      const t = raw.trim();
      if (!t) return;
      history.push(t); histIdx = -1;
      await printH(
        `<span style="color:var(--g2)">${promptStr()}</span>` +
        `<span style="color:var(--text)">${t}</span>`
      );
      const parts = t.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1);

      // Easter eggs
      if (cmd === 'sudo') { await print('  Nice try. Not in sudoers. ', 'amber'); return; }
      if (cmd === 'rm' && args.includes('-rf')) { await print(' Protected. Nice try.', 'err'); return; }
      if (cmd === 'uname') { await print('  PortfolioOS 2.0 SK-Kernel Kathmandu 2025', 'cyan'); return; }
      if (cmd === 'date') { await print('  ' + new Date().toString(), 'cyan'); return; }
      if (cmd === 'echo') { await print('  ' + args.join(' '), 'white'); return; }

      if (CMDS[cmd]) await CMDS[cmd](args);
      else await print(`  bash: ${cmd}: command not found  (try 'help')`, 'err');
    }

    // ═══════════════════════════════════════
    //  AUTOCOMPLETE
    // ═══════════════════════════════════════
    const acBox = document.getElementById('ac-box');
    const allCmds = Object.keys(CMDS).concat(['sudo', 'uname', 'date', 'echo']);

    function getAC(inp) {
      const parts = inp.split(/\s+/);
      if (parts.length === 1) return allCmds.filter(c => c.startsWith(parts[0]));
      const node = getNode(curPath);
      if (!node) return [];
      const partial = parts[parts.length - 1];
      return Object.keys(node).filter(n => n.startsWith(partial));
    }

    function showAC(opts) {
      acBox.innerHTML = ''; acSel = -1;
      if (!opts.length) { acBox.style.display = 'none'; return; }
      opts.forEach(o => {
        const d = document.createElement('div');
        d.className = 'ac-item'; d.textContent = o;
        d.addEventListener('click', () => applyAC(o));
        acBox.appendChild(d);
      });
      acBox.style.display = 'block';
    }

    function applyAC(o) {
      const inp = document.getElementById('cmd-input');
      const parts = inp.value.split(/\s+/);
      parts[parts.length - 1] = o;
      inp.value = parts.join(' ');
      acBox.style.display = 'none';
      inp.focus();
    }

    // ═══════════════════════════════════════
    //  INPUT
    // ═══════════════════════════════════════
    function updatePrompt() {
      document.getElementById('prompt').textContent = promptStr();
      const p = curPath.length === 1 ? '~' : '~/' + curPath.slice(1).join('/');
      document.getElementById('tb-path').textContent = p;
    }

    const inp = document.getElementById('cmd-input');

    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        acBox.style.display = 'none';
        const v = inp.value; inp.value = '';
        exec(v);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const opts = getAC(inp.value);
        if (opts.length === 1) applyAC(opts[0]);
        else if (opts.length > 1) showAC(opts);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (acBox.style.display === 'block') {
          acSel = Math.max(0, acSel - 1);
          [...acBox.children].forEach((el, i) => el.classList.toggle('sel', i === acSel));
        } else {
          if (histIdx < history.length - 1) histIdx++;
          inp.value = history[history.length - 1 - histIdx] || '';
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (acBox.style.display === 'block') {
          acSel = Math.min(acBox.children.length - 1, acSel + 1);
          [...acBox.children].forEach((el, i) => el.classList.toggle('sel', i === acSel));
        } else {
          if (histIdx > 0) histIdx--;
          else { histIdx = -1; inp.value = ''; return; }
          inp.value = history[history.length - 1 - histIdx] || '';
        }
      } else if (e.key === 'Escape') {
        acBox.style.display = 'none';
      }
    });

    inp.addEventListener('input', () => {
      if (!inp.value) { acBox.style.display = 'none'; return; }
      const opts = getAC(inp.value);
      if (opts.length > 1 && opts.length < 10) showAC(opts);
      else acBox.style.display = 'none';
    });

    document.addEventListener('click', e => {
      if (!acBox.contains(e.target) && e.target !== inp) acBox.style.display = 'none';
    });

    document.getElementById('terminal-wrapper').addEventListener('click', () => inp.focus());

    // ═══════════════════════════════════════
    //  3D TILT
    // ═══════════════════════════════════════
    const t3d = document.getElementById('terminal-3d');
    let tiltX = 0, tiltY = 0, targetTX = 0, targetTY = 0;

    document.addEventListener('mousemove', e => {
      if (!document.getElementById('terminal-wrapper').style.display ||
        document.getElementById('terminal-wrapper').style.display === 'none') return;
      const cx = innerWidth / 2, cy = innerHeight / 2;
      targetTX = ((e.clientX - cx) / cx) * 7;
      targetTY = -((e.clientY - cy) / cy) * 4;
    });

    (function animTilt() {
      tiltX += (targetTX - tiltX) * .05;
      tiltY += (targetTY - tiltY) * .05;
      t3d.style.transform = `perspective(1400px) rotateY(${tiltX}deg) rotateX(${tiltY}deg) translateZ(0)`;
      requestAnimationFrame(animTilt);
    })();

    // Device orientation for mobile
    window.addEventListener('deviceorientation', e => {
      if (e.gamma !== null) {
        targetTX = (e.gamma / 30) * 8;
        targetTY = -(e.beta / 30) * 5;
      }
    });

    // ═══════════════════════════════════════
    //  CLOCK
    // ═══════════════════════════════════════
    function tick() {
      document.getElementById('tb-time').textContent =
        new Date().toLocaleTimeString('en-US', { hour12: false });
    }
    setInterval(tick, 1000); tick();

    // ═══════════════════════════════════════
    //  BOOT SEQUENCE
    // ═══════════════════════════════════════
    const bootSeq = [
      { text: '[ OK ]  Kernel initialised', cls: 'bl-ok', delay: 400 },
      { text: '[ OK ]  Loading filesystem…', cls: 'bl-ok', delay: 700 },
      { text: '[ OK ]  Mounting /home/sk…', cls: 'bl-ok', delay: 950 },
      { text: '[ ** ]  Scanning easter eggs…', cls: 'bl-warn', delay: 1200 },
      { text: '[ OK ]  Eggs secured  ', cls: 'bl-ok', delay: 1500 },
      { text: '[ OK ]  Loading skill modules', cls: 'bl-ok', delay: 1750 },
      { text: '[ OK ]  Network services up', cls: 'bl-ok', delay: 2000 },
      { text: '[ OK ]  Terminal ready', cls: 'bl-info', delay: 2250 },
    ];

    function startBoot() {
      const boot = document.getElementById('boot');
      const log = document.getElementById('boot-log');
      const bar = document.getElementById('boot-bar-fill');
      boot.style.opacity = '1';
      boot.style.display = 'flex';
      log.innerHTML = '';
      bar.style.width = '0%';

      bootSeq.forEach(({ text, cls, delay }, i) => {
        setTimeout(() => {
          const d = document.createElement('div');
          d.className = 'bl ' + cls; d.textContent = text;
          log.appendChild(d);
          bar.style.width = ((i + 1) / bootSeq.length * 100) + '%';
        }, delay);
      });

      setTimeout(() => {
        boot.style.opacity = '0';
        setTimeout(() => {
          boot.style.display = 'none';
          bootDone = true;
          const tw = document.getElementById('terminal-wrapper');
          tw.style.display = 'flex';
          tw.style.opacity = '0';
          tw.style.transition = 'opacity .7s ease';
          setTimeout(() => { tw.style.opacity = '1'; inp.focus(); }, 50);
        }, 800);
      }, 2900);
    }

    startBoot();